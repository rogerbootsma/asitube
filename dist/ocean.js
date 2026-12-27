var qr="Drag or use arrow keys to look around. Scroll or press + / \u2212 to zoom. Press Home to center.",Yr=o=>Math.exp(Math.sign(o)*.08);function Zr(o,e,t,n){if(o.ctrlKey||o.metaKey||o.altKey)return!1;switch(o.key){case"Home":n();break;case"ArrowLeft":e(.08,0);break;case"ArrowRight":e(-.08,0);break;case"ArrowUp":e(0,.06);break;case"ArrowDown":e(0,-.06);break;case"+":case"=":t(.93);break;case"-":t(1.07);break;default:return!1}return!0}function $r(o,e,t,n){let i=-1,s=0,r=0;o.onpointerdown=a=>{!a.isPrimary||a.button!==0||(o.focus({preventScroll:!0}),i=a.pointerId,o.setPointerCapture(i),s=a.clientX,r=a.clientY)},o.onpointermove=a=>{if(i===a.pointerId){if(!(a.buttons&1)){i=-1;return}e((s-a.clientX)*.0025,(r-a.clientY)*.0025),s=a.clientX,r=a.clientY}},o.onlostpointercapture=()=>{i=-1},o.ondblclick=n,o.onwheel=a=>{a.ctrlKey||a.metaKey||!a.deltaY||(a.preventDefault(),t(Yr(a.deltaY)))},o.onkeydown=a=>{Zr(a,e,t,n)&&(a.preventDefault(),a.stopPropagation())}}var Ea=1;var Ra=3,sr=0,Ca=1,On=2;var Pa=1;var Ia=100;var La=204,Da=205;var zs=0,ks=1,Gs=2,_i=3,Vs=4,Hs=5,Ws=6,Xs=7,Ki=0,Na=1,Ua=2;var rr=1,ar=2,or=3,lr=4,cr=5,hr=6,ur=7;var dr=300;var Fa=302;var wn=1e3,jt=1001,qs=1002,Ys=1003;var ji=1006;var Oa=1008;var fr=1009;var Ba=1015;var za=1023;var pr=1030;var Tn=2300,yi=2301,mi=2302,Zs=2303,Js=2400,$s=2401,Ks=2402;var ka=0;var mr="",ve="srgb",js="srgb-linear",Qs="linear",gi="srgb";var xi=7680;var Ga=519;var Va=35044;var gr="300 es",pt=2e3,An=2001;function Oo(o){for(let e=o.length-1;e>=0;--e)if(o[e]>=65535)return!0;return!1}function Bo(o){return ArrayBuffer.isView(o)&&!(o instanceof DataView)}function er(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}var Kr={},Si=null;function Ha(o){let e=o[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=o[1];t&&t.isStackTrace?o[0]+=" "+t.getLocation():o[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return o}function K(...o){o=Ha(o);let e="THREE."+o.shift();if(Si)Si("warn",e,...o);else{let t=o[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...o)}}function Q(...o){o=Ha(o);let e="THREE."+o.shift();if(Si)Si("error",e,...o);else{let t=o[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...o)}}function vi(...o){let e=o.join(" ");e in Kr||(Kr[e]=!0,K(...o))}var zo={[zs]:zs,[Gs]:Ws,[Vs]:Vs,[_i]:Hs,[ks]:ks,[Ws]:Gs,[Xs]:Xs,[Hs]:_i},mt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,e);e.target=null}}},he=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],jr=1234567,yn=Math.PI/180,En=180/Math.PI;function an(){let o=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(he[o&255]+he[o>>8&255]+he[o>>16&255]+he[o>>24&255]+"-"+he[e&255]+he[e>>8&255]+"-"+he[e>>16&15|64]+he[e>>24&255]+"-"+he[t&63|128]+he[t>>8&255]+"-"+he[t>>16&255]+he[t>>24&255]+he[n&255]+he[n>>8&255]+he[n>>16&255]+he[n>>24&255]).toLowerCase()}function H(o,e,t){return Math.max(e,Math.min(t,o))}function xr(o,e){return(o%e+e)%e}function ko(o,e,t,n,i){return n+(o-e)*(i-n)/(t-e)}function Go(o,e,t){return o!==e?(t-o)/(e-o):0}function Sn(o,e,t){return(1-t)*o+t*e}function Vo(o,e,t,n){return Sn(o,e,1-Math.exp(-t*n))}function Ho(o,e=1){return e-Math.abs(xr(o,e*2)-e)}function Wo(o,e,t){return o<=e?0:o>=t?1:(o=(o-e)/(t-e),o*o*(3-2*o))}function Xo(o,e,t){return o<=e?0:o>=t?1:(o=(o-e)/(t-e),o*o*o*(o*(o*6-15)+10))}function qo(o,e){return o+Math.floor(Math.random()*(e-o+1))}function Yo(o,e){return o+Math.random()*(e-o)}function Zo(o){return o*(.5-Math.random())}function Jo(o){o!==void 0&&(jr=o);let e=jr+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function $o(o){return o*yn}function Ko(o){return o*En}function jo(o){return o>0&&Number.isInteger(o)&&2**Math.round(Math.log2(o))===o}function Qo(o){return Math.pow(2,Math.ceil(Math.log(o)/Math.LN2))}function Wa(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function el(o,e,t,n,i){let s=Math.cos,r=Math.sin,a=s(t/2),c=r(t/2),l=s((e+n)/2),h=r((e+n)/2),u=s((e-n)/2),d=r((e-n)/2),f=s((n-e)/2),p=r((n-e)/2);switch(i){case"XYX":o.set(a*h,c*u,c*d,a*l);break;case"YZY":o.set(c*d,a*h,c*u,a*l);break;case"ZXZ":o.set(c*u,c*d,a*h,a*l);break;case"XZX":o.set(a*h,c*p,c*f,a*l);break;case"YXY":o.set(c*f,a*h,c*p,a*l);break;case"ZYZ":o.set(c*p,c*f,a*h,a*l);break;default:K("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function vr(o){switch(o.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Xa(o,e){if(e.constructor===Float32Array)return o;let t=vr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(o/t,-1)}function qa(o,e){if(e.constructor===Float32Array)return o;let t=vr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(o*t)}var Y={DEG2RAD:yn,RAD2DEG:En,generateUUID:an,clamp:H,euclideanModulo:xr,mapLinear:ko,inverseLerp:Go,lerp:Sn,damp:Vo,pingpong:Ho,smoothstep:Wo,smootherstep:Xo,randInt:qo,randFloat:Yo,randFloatSpread:Zo,seededRandom:Jo,degToRad:$o,radToDeg:Ko,isPowerOfTwo:jo,ceilPowerOfTwo:Qo,floorPowerOfTwo:Wa,setQuaternionFromProperEuler:el,normalize:qa,denormalize:Xa},B=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*n-r*i+e.x,this.y=s*i+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},_e=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,r,a){let c=n[i+0],l=n[i+1],h=n[i+2],u=n[i+3],d=s[r+0],f=s[r+1],p=s[r+2],m=s[r+3];if(u!==m||c!==d||l!==f||h!==p){let g=c*d+l*f+h*p+u*m;g<0&&(d=-d,f=-f,p=-p,m=-m,g=-g);let x=1-a;if(g<.9995){let w=Math.acos(g),M=Math.sin(w);x=Math.sin(x*w)/M,a=Math.sin(a*w)/M,c=c*x+d*a,l=l*x+f*a,h=h*x+p*a,u=u*x+m*a}else{c=c*x+d*a,l=l*x+f*a,h=h*x+p*a,u=u*x+m*a;let w=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=w,l*=w,h*=w,u*=w}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,s,r){let a=n[i],c=n[i+1],l=n[i+2],h=n[i+3],u=s[r],d=s[r+1],f=s[r+2],p=s[r+3];return e[t]=a*p+h*u+c*f-l*d,e[t+1]=c*p+h*d+l*u-a*f,e[t+2]=l*p+h*f+a*d-c*u,e[t+3]=h*p-a*u-c*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,r=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(i/2),u=a(s/2),d=c(n/2),f=c(i/2),p=c(s/2);switch(r){case"XYZ":this._x=d*h*u+l*f*p,this._y=l*f*u-d*h*p,this._z=l*h*p+d*f*u,this._w=l*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+l*f*p,this._y=l*f*u-d*h*p,this._z=l*h*p-d*f*u,this._w=l*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-l*f*p,this._y=l*f*u+d*h*p,this._z=l*h*p+d*f*u,this._w=l*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-l*f*p,this._y=l*f*u+d*h*p,this._z=l*h*p-d*f*u,this._w=l*h*u+d*f*p;break;case"YZX":this._x=d*h*u+l*f*p,this._y=l*f*u+d*h*p,this._z=l*h*p-d*f*u,this._w=l*h*u-d*f*p;break;case"XZY":this._x=d*h*u-l*f*p,this._y=l*f*u-d*h*p,this._z=l*h*p+d*f*u,this._w=l*h*u+d*f*p;break;default:K("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],r=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=n+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(s-l)*f,this._z=(r-i)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-c)/f,this._x=.25*f,this._y=(i+r)/f,this._z=(s+l)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(s-l)/f,this._x=(i+r)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(r-i)/f,this._x=(s+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(H(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,r=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+r*a+i*l-s*c,this._y=i*h+r*c+s*a-n*l,this._z=s*h+r*l+n*c-i*a,this._w=r*h-n*a-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,s=e._z,r=e._w,a=this.dot(e);a<0&&(n=-n,i=-i,s=-s,r=-r,a=-a);let c=1-t;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+i*t,this._z=this._z*c+s*t,this._w=this._w*c+r*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+i*t,this._z=this._z*c+s*t,this._w=this._w*c+r*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},y=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Qr.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Qr.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,r=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,r=e.y,a=e.z,c=e.w,l=2*(r*i-a*n),h=2*(a*t-s*i),u=2*(s*n-r*t);return this.x=t+c*l+r*u-a*h,this.y=n+c*h+a*l-s*u,this.z=i+c*u+s*h-r*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,r=t.x,a=t.y,c=t.z;return this.x=i*c-s*a,this.y=s*r-n*c,this.z=n*a-i*r,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ms.copy(this).projectOnVector(e),this.sub(ms)}reflect(e){return this.sub(ms.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ms=new y,Qr=new _e,k=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,i,s,r,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,r,a,c,l)}set(e,t,n,i,s,r,a,c,l){let h=this.elements;return h[0]=e,h[1]=i,h[2]=a,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=i[0],g=i[3],x=i[6],w=i[1],M=i[4],_=i[7],S=i[2],C=i[5],E=i[8];return s[0]=r*m+a*w+c*S,s[3]=r*g+a*M+c*C,s[6]=r*x+a*_+c*E,s[1]=l*m+h*w+u*S,s[4]=l*g+h*M+u*C,s[7]=l*x+h*_+u*E,s[2]=d*m+f*w+p*S,s[5]=d*g+f*M+p*C,s[8]=d*x+f*_+p*E,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*r*h-t*a*l-n*s*h+n*a*c+i*s*l-i*r*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*r-a*l,d=a*c-h*s,f=l*s-r*c,p=t*u+n*d+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(i*l-h*n)*m,e[2]=(a*n-i*r)*m,e[3]=d*m,e[4]=(h*t-i*c)*m,e[5]=(i*s-a*t)*m,e[6]=f*m,e[7]=(n*c-l*t)*m,e[8]=(r*t-n*s)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,r,a){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*r+l*a)+r+e,-i*l,i*c,-i*(-l*r+c*a)+a+t,0,0,1),this}scale(e,t){return vi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(gs.makeScale(e,t)),this}rotate(e){return vi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(gs.makeRotation(-e)),this}translate(e,t){return vi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(gs.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},gs=new k,ea=new k().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ta=new k().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function tl(){let o={enabled:!0,workingColorSpace:js,spaces:{},convert:function(i,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===gi&&(i.r=qe(i.r),i.g=qe(i.g),i.b=qe(i.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===gi&&(i.r=Qt(i.r),i.g=Qt(i.g),i.b=Qt(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===mr?Qs:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,r){return i.copy(this.spaces[r].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return o.define({[js]:{primaries:e,whitePoint:n,transfer:Qs,toXYZ:ea,fromXYZ:ta,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ve},outputColorSpaceConfig:{drawingBufferColorSpace:ve}},[ve]:{primaries:e,whitePoint:n,transfer:gi,toXYZ:ea,fromXYZ:ta,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ve}}}),o}var Te=tl();function qe(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function Qt(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}var Gt,Mi=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Gt===void 0&&(Gt=er("canvas")),Gt.width=e.width,Gt.height=e.height;let i=Gt.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Gt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=er("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=qe(s[r]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(qe(t[n]/255)*255):t[n]=qe(t[n]);return{data:t,width:e.width,height:e.height}}else return K("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},nl=0,bi=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:nl++}),this.uuid=an(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,a=i.length;r<a;r++)i[r].isDataTexture?s.push(xs(i[r].image)):s.push(xs(i[r]))}else s=xs(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function xs(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?Mi.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(K("Texture: Unable to serialize Texture."),{})}var il=0,vs=new y,Ye=class o extends mt{constructor(e=o.DEFAULT_IMAGE,t=o.DEFAULT_MAPPING,n=jt,i=jt,s=ji,r=Oa,a=za,c=fr,l=o.DEFAULT_ANISOTROPY,h=mr){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:il++}),this.uuid=an(),this.name="",this.source=new bi(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new B(0,0),this.repeat=new B(1,1),this.center=new B(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new k,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(vs).x}get height(){return this.source.getSize(vs).y}get depth(){return this.source.getSize(vs).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){K(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){K(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==dr)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case wn:e.x=e.x-Math.floor(e.x);break;case jt:e.x=e.x<0?0:1;break;case qs:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case wn:e.y=e.y-Math.floor(e.y);break;case jt:e.y=e.y<0?0:1;break;case qs:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ye.DEFAULT_IMAGE=null;Ye.DEFAULT_MAPPING=dr;Ye.DEFAULT_ANISOTROPY=1;var pe=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*t+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*t+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*t+r[7]*n+r[11]*i+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],p=c[9],m=c[2],g=c[6],x=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-m)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+m)<.1&&Math.abs(p+g)<.1&&Math.abs(l+f+x-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(l+1)/2,_=(f+1)/2,S=(x+1)/2,C=(h+d)/4,E=(u+m)/4,T=(p+g)/4;return M>_&&M>S?M<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(M),i=C/n,s=E/n):_>S?_<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(_),n=C/i,s=T/i):S<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(S),n=E/s,i=T/s),this.set(n,i,s,t),this}let w=Math.sqrt((g-p)*(g-p)+(u-m)*(u-m)+(d-h)*(d-h));return Math.abs(w)<.001&&(w=1),this.x=(g-p)/w,this.y=(u-m)/w,this.z=(d-h)/w,this.w=Math.acos((l+f+x-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this.w=H(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this.w=H(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var Rn=class extends Ye{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Ys,this.minFilter=Ys,this.wrapR=jt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var se=class o{static{this.prototype.isMatrix4=!0}constructor(e,t,n,i,s,r,a,c,l,h,u,d,f,p,m,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,r,a,c,l,h,u,d,f,p,m,g)}set(e,t,n,i,s,r,a,c,l,h,u,d,f,p,m,g){let x=this.elements;return x[0]=e,x[4]=t,x[8]=n,x[12]=i,x[1]=s,x[5]=r,x[9]=a,x[13]=c,x[2]=l,x[6]=h,x[10]=u,x[14]=d,x[3]=f,x[7]=p,x[11]=m,x[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new o().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,i=1/Vt.setFromMatrixColumn(e,0).length(),s=1/Vt.setFromMatrixColumn(e,1).length(),r=1/Vt.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,r=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let d=r*h,f=r*u,p=a*h,m=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=f+p*l,t[5]=d-m*l,t[9]=-a*c,t[2]=m-d*l,t[6]=p+f*l,t[10]=r*c}else if(e.order==="YXZ"){let d=c*h,f=c*u,p=l*h,m=l*u;t[0]=d+m*a,t[4]=p*a-f,t[8]=r*l,t[1]=r*u,t[5]=r*h,t[9]=-a,t[2]=f*a-p,t[6]=m+d*a,t[10]=r*c}else if(e.order==="ZXY"){let d=c*h,f=c*u,p=l*h,m=l*u;t[0]=d-m*a,t[4]=-r*u,t[8]=p+f*a,t[1]=f+p*a,t[5]=r*h,t[9]=m-d*a,t[2]=-r*l,t[6]=a,t[10]=r*c}else if(e.order==="ZYX"){let d=r*h,f=r*u,p=a*h,m=a*u;t[0]=c*h,t[4]=p*l-f,t[8]=d*l+m,t[1]=c*u,t[5]=m*l+d,t[9]=f*l-p,t[2]=-l,t[6]=a*c,t[10]=r*c}else if(e.order==="YZX"){let d=r*c,f=r*l,p=a*c,m=a*l;t[0]=c*h,t[4]=m-d*u,t[8]=p*u+f,t[1]=u,t[5]=r*h,t[9]=-a*h,t[2]=-l*h,t[6]=f*u+p,t[10]=d-m*u}else if(e.order==="XZY"){let d=r*c,f=r*l,p=a*c,m=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+m,t[5]=r*h,t[9]=f*u-p,t[2]=p*u-f,t[6]=a*h,t[10]=m*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(sl,e,rl)}lookAt(e,t,n){let i=this.elements;return ye.subVectors(e,t),ye.lengthSq()===0&&(ye.z=1),ye.normalize(),lt.crossVectors(n,ye),lt.lengthSq()===0&&(Math.abs(n.z)===1?ye.x+=1e-4:ye.z+=1e-4,ye.normalize(),lt.crossVectors(n,ye)),lt.normalize(),Yn.crossVectors(ye,lt),i[0]=lt.x,i[4]=Yn.x,i[8]=ye.x,i[1]=lt.y,i[5]=Yn.y,i[9]=ye.y,i[2]=lt.z,i[6]=Yn.z,i[10]=ye.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],g=n[10],x=n[14],w=n[3],M=n[7],_=n[11],S=n[15],C=i[0],E=i[4],T=i[8],v=i[12],b=i[1],A=i[5],R=i[9],P=i[13],I=i[2],L=i[6],U=i[10],F=i[14],O=i[3],X=i[7],V=i[11],oe=i[15];return s[0]=r*C+a*b+c*I+l*O,s[4]=r*E+a*A+c*L+l*X,s[8]=r*T+a*R+c*U+l*V,s[12]=r*v+a*P+c*F+l*oe,s[1]=h*C+u*b+d*I+f*O,s[5]=h*E+u*A+d*L+f*X,s[9]=h*T+u*R+d*U+f*V,s[13]=h*v+u*P+d*F+f*oe,s[2]=p*C+m*b+g*I+x*O,s[6]=p*E+m*A+g*L+x*X,s[10]=p*T+m*R+g*U+x*V,s[14]=p*v+m*P+g*F+x*oe,s[3]=w*C+M*b+_*I+S*O,s[7]=w*E+M*A+_*L+S*X,s[11]=w*T+M*R+_*U+S*V,s[15]=w*v+M*P+_*F+S*oe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],r=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],g=e[11],x=e[15],w=c*f-l*d,M=a*f-l*u,_=a*d-c*u,S=r*f-l*h,C=r*d-c*h,E=r*u-a*h;return t*(m*w-g*M+x*_)-n*(p*w-g*S+x*C)+i*(p*M-m*S+x*E)-s*(p*_-m*C+g*E)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[1],r=e[5],a=e[9],c=e[2],l=e[6],h=e[10];return t*(r*h-a*l)-n*(s*h-a*c)+i*(s*l-r*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],g=e[14],x=e[15],w=t*a-n*r,M=t*c-i*r,_=t*l-s*r,S=n*c-i*a,C=n*l-s*a,E=i*l-s*c,T=h*m-u*p,v=h*g-d*p,b=h*x-f*p,A=u*g-d*m,R=u*x-f*m,P=d*x-f*g,I=w*P-M*R+_*A+S*b-C*v+E*T;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let L=1/I;return e[0]=(a*P-c*R+l*A)*L,e[1]=(i*R-n*P-s*A)*L,e[2]=(m*E-g*C+x*S)*L,e[3]=(d*C-u*E-f*S)*L,e[4]=(c*b-r*P-l*v)*L,e[5]=(t*P-i*b+s*v)*L,e[6]=(g*_-p*E-x*M)*L,e[7]=(h*E-d*_+f*M)*L,e[8]=(r*R-a*b+l*T)*L,e[9]=(n*b-t*R-s*T)*L,e[10]=(p*C-m*_+x*w)*L,e[11]=(u*_-h*C-f*w)*L,e[12]=(a*v-r*A-c*T)*L,e[13]=(t*A-n*v+i*T)*L,e[14]=(m*M-p*S-g*w)*L,e[15]=(h*S-u*M+d*w)*L,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,r=e.x,a=e.y,c=e.z,l=s*r,h=s*a;return this.set(l*r+n,l*a-i*c,l*c+i*a,0,l*a+i*c,h*a+n,h*c-i*r,0,l*c-i*a,h*c+i*r,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,r){return this.set(1,n,s,0,e,1,r,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,r=t._y,a=t._z,c=t._w,l=s+s,h=r+r,u=a+a,d=s*l,f=s*h,p=s*u,m=r*h,g=r*u,x=a*u,w=c*l,M=c*h,_=c*u,S=n.x,C=n.y,E=n.z;return i[0]=(1-(m+x))*S,i[1]=(f+_)*S,i[2]=(p-M)*S,i[3]=0,i[4]=(f-_)*C,i[5]=(1-(d+x))*C,i[6]=(g+w)*C,i[7]=0,i[8]=(p+M)*E,i[9]=(g-w)*E,i[10]=(1-(d+m))*E,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),t.identity(),this;let r=Vt.set(i[0],i[1],i[2]).length(),a=Vt.set(i[4],i[5],i[6]).length(),c=Vt.set(i[8],i[9],i[10]).length();s<0&&(r=-r),Le.copy(this);let l=1/r,h=1/a,u=1/c;return Le.elements[0]*=l,Le.elements[1]*=l,Le.elements[2]*=l,Le.elements[4]*=h,Le.elements[5]*=h,Le.elements[6]*=h,Le.elements[8]*=u,Le.elements[9]*=u,Le.elements[10]*=u,t.setFromRotationMatrix(Le),n.x=r,n.y=a,n.z=c,this}makePerspective(e,t,n,i,s,r,a=pt,c=!1){let l=this.elements,h=2*s/(t-e),u=2*s/(n-i),d=(t+e)/(t-e),f=(n+i)/(n-i),p,m;if(c)p=s/(r-s),m=r*s/(r-s);else if(a===pt)p=-(r+s)/(r-s),m=-2*r*s/(r-s);else if(a===An)p=-r/(r-s),m=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,s,r,a=pt,c=!1){let l=this.elements,h=2/(t-e),u=2/(n-i),d=-(t+e)/(t-e),f=-(n+i)/(n-i),p,m;if(c)p=1/(r-s),m=r/(r-s);else if(a===pt)p=-2/(r-s),m=-(r+s)/(r-s);else if(a===An)p=-1/(r-s),m=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Vt=new y,Le=new se,sl=new y(0,0,0),rl=new y(1,1,1),lt=new y,Yn=new y,ye=new y,na=new se,ia=new _e,Ze=class o{constructor(e=0,t=0,n=0,i=o.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],r=i[4],a=i[8],c=i[1],l=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(H(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-H(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(H(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-H(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(H(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-H(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:K("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return na.makeRotationFromQuaternion(e),this.setFromRotationMatrix(na,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ia.setFromEuler(this),this.setFromQuaternion(ia,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ze.DEFAULT_ORDER="XYZ";var wi=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},al=0,sa=new y,Ht=new _e,Ge=new se,Zn=new y,mn=new y,ol=new y,ll=new _e,ra=new y(1,0,0),aa=new y(0,1,0),oa=new y(0,0,1),la={type:"added"},cl={type:"removed"},Wt={type:"childadded",child:null},_s={type:"childremoved",child:null},de=class o extends mt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:al++}),this.uuid=an(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=o.DEFAULT_UP.clone();let e=new y,t=new Ze,n=new _e,i=new y(1,1,1);function s(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new k}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=o.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=o.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new wi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ht.setFromAxisAngle(e,t),this.quaternion.multiply(Ht),this}rotateOnWorldAxis(e,t){return Ht.setFromAxisAngle(e,t),this.quaternion.premultiply(Ht),this}rotateX(e){return this.rotateOnAxis(ra,e)}rotateY(e){return this.rotateOnAxis(aa,e)}rotateZ(e){return this.rotateOnAxis(oa,e)}translateOnAxis(e,t){return sa.copy(e).applyQuaternion(this.quaternion),this.position.add(sa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ra,e)}translateY(e){return this.translateOnAxis(aa,e)}translateZ(e){return this.translateOnAxis(oa,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ge.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Zn.copy(e):Zn.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),mn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ge.lookAt(mn,Zn,this.up):Ge.lookAt(Zn,mn,this.up),this.quaternion.setFromRotationMatrix(Ge),i&&(Ge.extractRotation(i.matrixWorld),Ht.setFromRotationMatrix(Ge),this.quaternion.premultiply(Ht.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Q("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(la),Wt.child=e,this.dispatchEvent(Wt),Wt.child=null):Q("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(cl),_s.child=e,this.dispatchEvent(_s),_s.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ge.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ge.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ge),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(la),Wt.child=e,this.dispatchEvent(Wt),Wt.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mn,e,ol),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mn,ll,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,i=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*n-s[8]*i,s[13]+=n-s[1]*t-s[5]*n-s[9]*i,s[14]+=i-s[2]*t-s[6]*n-s[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];s(e.shapes,u)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(e.materials,this.material[c]));i.material=a}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];i.animations.push(s(e.animations,c))}}if(t){let a=r(e.geometries),c=r(e.materials),l=r(e.textures),h=r(e.images),u=r(e.shapes),d=r(e.skeletons),f=r(e.animations),p=r(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function r(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};de.DEFAULT_UP=new y(0,1,0);de.DEFAULT_MATRIX_AUTO_UPDATE=!0;de.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ue=class extends de{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Ya={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ct={h:0,s:0,l:0},Jn={h:0,s:0,l:0};function ys(o,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?o+(e-o)*6*t:t<1/2?e:t<2/3?o+(e-o)*6*(2/3-t):o}var q=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ve){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Te.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=Te.workingColorSpace){return this.r=e,this.g=t,this.b=n,Te.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=Te.workingColorSpace){if(e=xr(e,1),t=H(t,0,1),n=H(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,r=2*n-s;this.r=ys(r,s,e+1/3),this.g=ys(r,s,e),this.b=ys(r,s,e-1/3)}return Te.colorSpaceToWorking(this,i),this}setStyle(e,t=ve){function n(s){s!==void 0&&parseFloat(s)<1&&K("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,r=i[1],a=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:K("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(s,16),t);K("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ve){let n=Ya[e.toLowerCase()];return n!==void 0?this.setHex(n,t):K("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=qe(e.r),this.g=qe(e.g),this.b=qe(e.b),this}copyLinearToSRGB(e){return this.r=Qt(e.r),this.g=Qt(e.g),this.b=Qt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ve){return Te.workingToColorSpace(ue.copy(this),e),Math.round(H(ue.r*255,0,255))*65536+Math.round(H(ue.g*255,0,255))*256+Math.round(H(ue.b*255,0,255))}getHexString(e=ve){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Te.workingColorSpace){Te.workingToColorSpace(ue.copy(this),t);let n=ue.r,i=ue.g,s=ue.b,r=Math.max(n,i,s),a=Math.min(n,i,s),c,l,h=(a+r)/2;if(a===r)c=0,l=0;else{let u=r-a;switch(l=h<=.5?u/(r+a):u/(2-r-a),r){case n:c=(i-s)/u+(i<s?6:0);break;case i:c=(s-n)/u+2;break;case s:c=(n-i)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Te.workingColorSpace){return Te.workingToColorSpace(ue.copy(this),t),e.r=ue.r,e.g=ue.g,e.b=ue.b,e}getStyle(e=ve){Te.workingToColorSpace(ue.copy(this),e);let t=ue.r,n=ue.g,i=ue.b;return e!==ve?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(ct),this.setHSL(ct.h+e,ct.s+t,ct.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ct),e.getHSL(Jn);let n=Sn(ct.h,Jn.h,t),i=Sn(ct.s,Jn.s,t),s=Sn(ct.l,Jn.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ue=new q;q.NAMES=Ya;var Cn=class extends de{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ze,this.environmentIntensity=1,this.environmentRotation=new Ze,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},De=new y,Ve=new y,Ss=new y,He=new y,Xt=new y,qt=new y,ca=new y,Ms=new y,bs=new y,ws=new y,Ts=new pe,As=new pe,Es=new pe,ft=class o{constructor(e=new y,t=new y,n=new y){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),De.subVectors(e,t),i.cross(De);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){De.subVectors(i,t),Ve.subVectors(n,t),Ss.subVectors(e,t);let r=De.dot(De),a=De.dot(Ve),c=De.dot(Ss),l=Ve.dot(Ve),h=Ve.dot(Ss),u=r*l-a*a;if(u===0)return s.set(0,0,0),null;let d=1/u,f=(l*c-a*h)*d,p=(r*h-a*c)*d;return s.set(1-f-p,p,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,He)===null?!1:He.x>=0&&He.y>=0&&He.x+He.y<=1}static getInterpolation(e,t,n,i,s,r,a,c){return this.getBarycoord(e,t,n,i,He)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,He.x),c.addScaledVector(r,He.y),c.addScaledVector(a,He.z),c)}static getInterpolatedAttribute(e,t,n,i,s,r){return Ts.setScalar(0),As.setScalar(0),Es.setScalar(0),Ts.fromBufferAttribute(e,t),As.fromBufferAttribute(e,n),Es.fromBufferAttribute(e,i),r.setScalar(0),r.addScaledVector(Ts,s.x),r.addScaledVector(As,s.y),r.addScaledVector(Es,s.z),r}static isFrontFacing(e,t,n,i){return De.subVectors(n,t),Ve.subVectors(e,t),De.cross(Ve).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return De.subVectors(this.c,this.b),Ve.subVectors(this.a,this.b),De.cross(Ve).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return o.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return o.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return o.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return o.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return o.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,r,a;Xt.subVectors(i,n),qt.subVectors(s,n),Ms.subVectors(e,n);let c=Xt.dot(Ms),l=qt.dot(Ms);if(c<=0&&l<=0)return t.copy(n);bs.subVectors(e,i);let h=Xt.dot(bs),u=qt.dot(bs);if(h>=0&&u<=h)return t.copy(i);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0&&c-h>0)return r=c/(c-h),t.copy(n).addScaledVector(Xt,r);ws.subVectors(e,s);let f=Xt.dot(ws),p=qt.dot(ws);if(p>=0&&f<=p)return t.copy(s);let m=f*l-c*p;if(m<=0&&l>=0&&p<=0)return a=l/(l-p),t.copy(n).addScaledVector(qt,a);let g=h*p-f*u;if(g<=0&&u-h>=0&&f-p>=0)return ca.subVectors(s,i),a=(u-h)/(u-h+(f-p)),t.copy(i).addScaledVector(ca,a);let x=1/(g+m+d);return r=m*x,a=d*x,t.copy(n).addScaledVector(Xt,r).addScaledVector(qt,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},gt=class{constructor(e=new y(1/0,1/0,1/0),t=new y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ne.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ne.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ne.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let r=0,a=s.count;r<a;r++)e.isMesh===!0?e.getVertexPosition(r,Ne):Ne.fromBufferAttribute(s,r),Ne.applyMatrix4(e.matrixWorld),this.expandByPoint(Ne);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),$n.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),$n.copy(n.boundingBox)),$n.applyMatrix4(e.matrixWorld),this.union($n)}let i=e.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ne),Ne.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(gn),Kn.subVectors(this.max,gn),Yt.subVectors(e.a,gn),Zt.subVectors(e.b,gn),Jt.subVectors(e.c,gn),ht.subVectors(Zt,Yt),ut.subVectors(Jt,Zt),Tt.subVectors(Yt,Jt);let t=[0,-ht.z,ht.y,0,-ut.z,ut.y,0,-Tt.z,Tt.y,ht.z,0,-ht.x,ut.z,0,-ut.x,Tt.z,0,-Tt.x,-ht.y,ht.x,0,-ut.y,ut.x,0,-Tt.y,Tt.x,0];return!Rs(t,Yt,Zt,Jt,Kn)||(t=[1,0,0,0,1,0,0,0,1],!Rs(t,Yt,Zt,Jt,Kn))?!1:(jn.crossVectors(ht,ut),t=[jn.x,jn.y,jn.z],Rs(t,Yt,Zt,Jt,Kn))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ne).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ne).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(We[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),We[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),We[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),We[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),We[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),We[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),We[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),We[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(We),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},We=[new y,new y,new y,new y,new y,new y,new y,new y],Ne=new y,$n=new gt,Yt=new y,Zt=new y,Jt=new y,ht=new y,ut=new y,Tt=new y,gn=new y,Kn=new y,jn=new y,At=new y;function Rs(o,e,t,n,i){for(let s=0,r=o.length-3;s<=r;s+=3){At.fromArray(o,s);let a=i.x*Math.abs(At.x)+i.y*Math.abs(At.y)+i.z*Math.abs(At.z),c=e.dot(At),l=t.dot(At),h=n.dot(At);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var ie=new y,Qn=new B,hl=0,re=class extends mt{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hl++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Va,this.updateRanges=[],this.gpuType=Ba,this.version=0,this._normalizationScale=e!==void 0?vr(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Qn.fromBufferAttribute(this,t),Qn.applyMatrix3(e),this.setXY(t,Qn.x,Qn.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ie.fromBufferAttribute(this,t),ie.applyMatrix3(e),this.setXYZ(t,ie.x,ie.y,ie.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ie.fromBufferAttribute(this,t),ie.applyMatrix4(e),this.setXYZ(t,ie.x,ie.y,ie.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ie.fromBufferAttribute(this,t),ie.applyNormalMatrix(e),this.setXYZ(t,ie.x,ie.y,ie.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ie.fromBufferAttribute(this,t),ie.transformDirection(e),this.setXYZ(t,ie.x,ie.y,ie.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Xa(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):qa(e,this.array)}};var Ti=class extends re{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ai=class extends re{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ee=class extends re{constructor(e,t,n){super(new Float32Array(e),t,n)}},ul=new gt,xn=new y,Cs=new y,Ct=class{constructor(e=new y,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):ul.setFromPoints(e).getCenter(n);let i=0;for(let s=0,r=e.length;s<r;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;xn.subVectors(e,this.center);let t=xn.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(xn,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Cs.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(xn.copy(e.center).add(Cs)),this.expandByPoint(xn.copy(e.center).sub(Cs))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},dl=0,we=new se,Ps=new de,$t=new y,Se=new gt,vn=new gt,ae=new y,fe=class o extends mt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:dl++}),this.uuid=an(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Oo(e)?Ai:Ti)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new k().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return we.makeRotationFromQuaternion(e),this.applyMatrix4(we),this}rotateX(e){return we.makeRotationX(e),this.applyMatrix4(we),this}rotateY(e){return we.makeRotationY(e),this.applyMatrix4(we),this}rotateZ(e){return we.makeRotationZ(e),this.applyMatrix4(we),this}translate(e,t,n){return we.makeTranslation(e,t,n),this.applyMatrix4(we),this}scale(e,t,n){return we.makeScale(e,t,n),this.applyMatrix4(we),this}lookAt(e){return Ps.lookAt(e),Ps.updateMatrix(),this.applyMatrix4(Ps.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter($t).negate(),this.translate($t.x,$t.y,$t.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,s=e.length;i<s;i++){let r=e[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new ee(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&K("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new gt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Q("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new y(-1/0,-1/0,-1/0),new y(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];Se.setFromBufferAttribute(s),this.morphTargetsRelative?(ae.addVectors(this.boundingBox.min,Se.min),this.boundingBox.expandByPoint(ae),ae.addVectors(this.boundingBox.max,Se.max),this.boundingBox.expandByPoint(ae)):(this.boundingBox.expandByPoint(Se.min),this.boundingBox.expandByPoint(Se.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Q('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ct);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Q("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new y,1/0);return}if(e){let n=this.boundingSphere.center;if(Se.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){let a=t[s];vn.setFromBufferAttribute(a),this.morphTargetsRelative?(ae.addVectors(Se.min,vn.min),Se.expandByPoint(ae),ae.addVectors(Se.max,vn.max),Se.expandByPoint(ae)):(Se.expandByPoint(vn.min),Se.expandByPoint(vn.max))}Se.getCenter(n);let i=0;for(let s=0,r=e.count;s<r;s++)ae.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(ae));if(t)for(let s=0,r=t.length;s<r;s++){let a=t[s],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)ae.fromBufferAttribute(a,l),c&&($t.fromBufferAttribute(e,l),ae.add($t)),i=Math.max(i,n.distanceToSquared(ae))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Q('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Q("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,s=t.uv,r=this.getAttribute("tangent");(r===void 0||r.count!==n.count)&&(r=new re(new Float32Array(4*n.count),4),this.setAttribute("tangent",r));let a=[],c=[],l=new Uint8Array(n.count);for(let v=0;v<n.count;v++)a[v]=new y,c[v]=new y;let h=new y,u=new y,d=new y,f=new B,p=new B,m=new B,g=new y,x=new y;function w(v,b,A){l[v]=l[b]=l[A]=1,h.fromBufferAttribute(n,v),u.fromBufferAttribute(n,b),d.fromBufferAttribute(n,A),f.fromBufferAttribute(s,v),p.fromBufferAttribute(s,b),m.fromBufferAttribute(s,A),u.sub(h),d.sub(h),p.sub(f),m.sub(f);let R=1/(p.x*m.y-m.x*p.y);isFinite(R)&&(g.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(R),x.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(R),a[v].add(g),a[b].add(g),a[A].add(g),c[v].add(x),c[b].add(x),c[A].add(x))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let v=0,b=M.length;v<b;++v){let A=M[v],R=A.start,P=A.count;for(let I=R,L=R+P;I<L;I+=3)w(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let _=new y,S=new y,C=new y,E=new y;function T(v){C.fromBufferAttribute(i,v),E.copy(C);let b=a[v];_.copy(b),_.sub(C.multiplyScalar(C.dot(b))).normalize(),S.crossVectors(E,b);let R=S.dot(c[v])<0?-1:1;r.setXYZW(v,_.x,_.y,_.z,R)}for(let v=0,b=n.count;v<b;++v)l[v]&&T(v);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new re(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new y,s=new y,r=new y,a=new y,c=new y,l=new y,h=new y,u=new y;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),m=e.getX(d+1),g=e.getX(d+2);i.fromBufferAttribute(t,p),s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,g),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),r.fromBufferAttribute(t,d+2),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ae.fromBufferAttribute(e,t),ae.normalize(),e.setXYZ(t,ae.x,ae.y,ae.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,u=a.normalized,d=new l.constructor(c.length*h),f=0,p=0;for(let m=0,g=c.length;m<g;m++){a.isInterleavedBufferAttribute?f=c[m]*a.data.stride+a.offset:f=c[m]*h;for(let x=0;x<h;x++)d[p++]=l[f++]}return new re(d,h,u)}if(this.index===null)return K("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new o,n=this.index.array,i=this.attributes;for(let a in i){let c=i[a],l=e(c,n);t.setAttribute(a,l)}let s=this.morphAttributes;for(let a in s){let c=[],l=s[a];for(let h=0,u=l.length;h<u;h++){let d=l[h],f=e(d,n);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let a=0,c=r.length;a<c;a++){let l=r[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let f=l[u];h.push(f.toJSON(e.data))}h.length>0&&(i[c]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(t))}let s=e.morphAttributes;for(let l in s){let h=[],u=s[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let r=e.groups;for(let l=0,h=r.length;l<h;l++){let u=r[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Is=new y,fl=new y,pl=new k,Be=class{constructor(e=new y(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Is.subVectors(n,t).cross(fl.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let i=e.delta(Is),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return n===!0&&(r<0||r>1)?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||pl.getNormalMatrix(e),i=this.coplanarPoint(Is).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},ml=0,Pt=class extends mt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ml++}),this.uuid=an(),this.name="",this.type="Material",this.blending=Pa,this.side=sr,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=La,this.blendDst=Da,this.blendEquation=Ia,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new q(0,0,0),this.blendAlpha=0,this.depthFunc=_i,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ga,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=xi,this.stencilZFail=xi,this.stencilZPass=xi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){K(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){K(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let r=[];for(let a in s){let c=s[a];delete c.metadata,r.push(c)}return r}if(t){let s=i(e.textures),r=i(e.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new q().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Be().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new B().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new B().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Xe=new y,Ls=new y,ei=new y,ti=new y,Pn=class{constructor(e=new y,t=new y(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Xe)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Xe.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Xe.copy(this.origin).addScaledVector(this.direction,t),Xe.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Ls.copy(e).add(t).multiplyScalar(.5),ei.copy(t).sub(e).normalize(),ti.copy(this.origin).sub(Ls);let s=e.distanceTo(t)*.5,r=-this.direction.dot(ei),a=ti.dot(this.direction),c=-ti.dot(ei),l=ti.lengthSq(),h=Math.abs(1-r*r),u,d,f,p;if(h>0)if(u=r*c-a,d=r*a-c,p=s*h,u>=0)if(d>=-p)if(d<=p){let m=1/h;u*=m,d*=m,f=u*(u+r*d+2*a)+d*(r*u+d+2*c)+l}else d=s,u=Math.max(0,-(r*d+a)),f=-u*u+d*(d+2*c)+l;else d=-s,u=Math.max(0,-(r*d+a)),f=-u*u+d*(d+2*c)+l;else d<=-p?(u=Math.max(0,-(-r*s+a)),d=u>0?-s:Math.min(Math.max(-s,-c),s),f=-u*u+d*(d+2*c)+l):d<=p?(u=0,d=Math.min(Math.max(-s,-c),s),f=d*(d+2*c)+l):(u=Math.max(0,-(r*s+a)),d=u>0?s:Math.min(Math.max(-s,-c),s),f=-u*u+d*(d+2*c)+l);else d=r>0?-s:s,u=Math.max(0,-(r*d+a)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Ls).addScaledVector(ei,d),f}intersectSphere(e,t){if(e.radius<0)return null;Xe.subVectors(e.center,this.origin);let n=Xe.dot(this.direction),i=Xe.dot(Xe)-n*n,s=e.radius*e.radius;if(i>s)return null;let r=Math.sqrt(s-i),a=n-r,c=n+r;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,r,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,i=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,i=(e.min.x-d.x)*l),h>=0?(s=(e.min.y-d.y)*h,r=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,r=(e.min.y-d.y)*h),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),u>=0?(a=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Xe)!==null}intersectTriangle(e,t,n,i,s){let r=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,u=e.x-r.x,d=e.y-r.y,f=e.z-r.z,p=t.x-r.x,m=t.y-r.y,g=t.z-r.z,x=n.x-r.x,w=n.y-r.y,M=n.z-r.z,_=Math.abs(c),S=Math.abs(l),C=Math.abs(h),E,T,v,b,A,R,P,I,L,U,F,O;if(_>=S&&_>=C?(v=c,R=u,L=p,O=x,c>=0?(E=l,T=h,b=d,A=f,P=m,I=g,U=w,F=M):(E=h,T=l,b=f,A=d,P=g,I=m,U=M,F=w)):S>=C?(v=l,R=d,L=m,O=w,l>=0?(E=h,T=c,b=f,A=u,P=g,I=p,U=M,F=x):(E=c,T=h,b=u,A=f,P=p,I=g,U=x,F=M)):(v=h,R=f,L=g,O=M,h>=0?(E=c,T=l,b=u,A=d,P=p,I=m,U=x,F=w):(E=l,T=c,b=d,A=u,P=m,I=p,U=w,F=x)),v===0)return null;let X=E/v,V=T/v,oe=1/v,le=b-X*R,ce=A-V*R,ne=P-X*L,xe=I-V*L,et=U-X*O,tt=F-V*O,nt=et*xe-tt*ne,it=le*tt-ce*et,st=ne*ce-xe*le;if(i){if(nt<0||it<0||st<0)return null}else if((nt<0||it<0||st<0)&&(nt>0||it>0||st>0))return null;let Ce=nt+it+st;if(Ce===0)return null;let G=oe*(nt*R+it*L+st*O);return(Ce>0?G<0:G>0)?null:this.at(G/Ce,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ei=class extends Pt{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new q(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ze,this.combine=Ki,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ha=new se,Et=new Pn,ni=new Ct,ua=new y,ii=new y,si=new y,ri=new y,Ds=new y,ai=new y,da=new y,oi=new y,Ae=class extends de{constructor(e=new fe,t=new Ei){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let a=this.morphTargetInfluences;if(s&&a){ai.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let h=a[c],u=s[c];h!==0&&(Ds.fromBufferAttribute(u,e),r?ai.addScaledVector(Ds,h):ai.addScaledVector(Ds.sub(t),h))}t.add(ai)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ni.copy(n.boundingSphere),ni.applyMatrix4(s),Et.copy(e.ray).recast(e.near),!(ni.containsPoint(Et.origin)===!1&&(Et.intersectSphere(ni,ua)===null||Et.origin.distanceToSquared(ua)>(e.far-e.near)**2))&&(ha.copy(s).invert(),Et.copy(e.ray).applyMatrix4(ha),!(n.boundingBox!==null&&Et.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Et)))}_computeIntersections(e,t,n){let i,s=this.geometry,r=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(r))for(let p=0,m=d.length;p<m;p++){let g=d[p],x=r[g.materialIndex],w=Math.max(g.start,f.start),M=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let _=w,S=M;_<S;_+=3){let C=a.getX(_),E=a.getX(_+1),T=a.getX(_+2);i=li(this,x,e,n,l,h,u,C,E,T),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let p=Math.max(0,f.start),m=Math.min(a.count,f.start+f.count);for(let g=p,x=m;g<x;g+=3){let w=a.getX(g),M=a.getX(g+1),_=a.getX(g+2);i=li(this,r,e,n,l,h,u,w,M,_),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(r))for(let p=0,m=d.length;p<m;p++){let g=d[p],x=r[g.materialIndex],w=Math.max(g.start,f.start),M=Math.min(c.count,Math.min(g.start+g.count,f.start+f.count));for(let _=w,S=M;_<S;_+=3){let C=_,E=_+1,T=_+2;i=li(this,x,e,n,l,h,u,C,E,T),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let p=Math.max(0,f.start),m=Math.min(c.count,f.start+f.count);for(let g=p,x=m;g<x;g+=3){let w=g,M=g+1,_=g+2;i=li(this,r,e,n,l,h,u,w,M,_),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}}};function gl(o,e,t,n,i,s,r,a){let c;if(e.side===Ca?c=n.intersectTriangle(r,s,i,!0,a):c=n.intersectTriangle(i,s,r,e.side===sr,a),c===null)return null;oi.copy(a),oi.applyMatrix4(o.matrixWorld);let l=t.ray.origin.distanceTo(oi);return l<t.near||l>t.far?null:{distance:l,point:oi.clone(),object:o}}function li(o,e,t,n,i,s,r,a,c,l){o.getVertexPosition(a,ii),o.getVertexPosition(c,si),o.getVertexPosition(l,ri);let h=gl(o,e,t,n,ii,si,ri,da);if(h){let u=new y;ft.getBarycoord(da,ii,si,ri,u),i&&(h.uv=ft.getInterpolatedAttribute(i,a,c,l,u,new B)),s&&(h.uv1=ft.getInterpolatedAttribute(s,a,c,l,u,new B)),r&&(h.normal=ft.getInterpolatedAttribute(r,a,c,l,u,new y),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:c,c:l,normal:new y,materialIndex:0};ft.getNormal(ii,si,ri,d.normal),h.face=d,h.barycoord=u}return h}var Rt=new Ct,xl=new B(.5,.5),ci=new y,Ri=class{constructor(e=new Be,t=new Be,n=new Be,i=new Be,s=new Be,r=new Be){this.planes=[e,t,n,i,s,r]}set(e,t,n,i,s,r){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(s),a[5].copy(r),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=pt,n=!1){let i=this.planes,s=e.elements,r=s[0],a=s[1],c=s[2],l=s[3],h=s[4],u=s[5],d=s[6],f=s[7],p=s[8],m=s[9],g=s[10],x=s[11],w=s[12],M=s[13],_=s[14],S=s[15];if(i[0].setComponents(l-r,f-h,x-p,S-w).normalize(),i[1].setComponents(l+r,f+h,x+p,S+w).normalize(),i[2].setComponents(l+a,f+u,x+m,S+M).normalize(),i[3].setComponents(l-a,f-u,x-m,S-M).normalize(),n)i[4].setComponents(c,d,g,_).normalize(),i[5].setComponents(l-c,f-d,x-g,S-_).normalize();else if(i[4].setComponents(l-c,f-d,x-g,S-_).normalize(),t===pt)i[5].setComponents(l+c,f+d,x+g,S+_).normalize();else if(t===An)i[5].setComponents(c,d,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Rt.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Rt.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Rt)}intersectsSprite(e){Rt.center.set(0,0,0);let t=xl.distanceTo(e.center);return Rt.radius=.7071067811865476+t,Rt.applyMatrix4(e.matrixWorld),this.intersectsSphere(Rt)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(ci.x=i.normal.x>0?e.max.x:e.min.x,ci.y=i.normal.y>0?e.max.y:e.min.y,ci.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(ci)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var en=class extends Pt{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new q(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ci=new y,Pi=new y,fa=new se,_n=new Pn,hi=new Ct,Ns=new y,pa=new y,Ii=class extends de{constructor(e=new fe,t=new en){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)Ci.fromBufferAttribute(t,i-1),Pi.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Ci.distanceTo(Pi);e.setAttribute("lineDistance",new ee(n,1))}else K("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),hi.copy(n.boundingSphere),hi.applyMatrix4(i),hi.radius+=s,e.ray.intersectsSphere(hi)===!1)return;fa.copy(i).invert(),_n.copy(e.ray).applyMatrix4(fa);let a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,r.start),p=Math.min(h.count,r.start+r.count);for(let m=f,g=p-1;m<g;m+=l){let x=h.getX(m),w=h.getX(m+1),M=ui(this,e,_n,c,x,w,m);M&&t.push(M)}if(this.isLineLoop){let m=h.getX(p-1),g=h.getX(f),x=ui(this,e,_n,c,m,g,p-1);x&&t.push(x)}}else{let f=Math.max(0,r.start),p=Math.min(d.count,r.start+r.count);for(let m=f,g=p-1;m<g;m+=l){let x=ui(this,e,_n,c,m,m+1,m);x&&t.push(x)}if(this.isLineLoop){let m=ui(this,e,_n,c,p-1,f,p-1);m&&t.push(m)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function ui(o,e,t,n,i,s,r){let a=o.geometry.attributes.position;if(Ci.fromBufferAttribute(a,i),Pi.fromBufferAttribute(a,s),t.distanceSqToSegment(Ci,Pi,Ns,pa)>n)return;Ns.applyMatrix4(o.matrixWorld);let l=e.ray.origin.distanceTo(Ns);if(!(l<e.near||l>e.far))return{distance:l,point:pa.clone().applyMatrix4(o.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:o}}var ma=new y,ga=new y,xt=class extends Ii{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)ma.fromBufferAttribute(t,i),ga.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+ma.distanceTo(ga);e.setAttribute("lineDistance",new ee(n,1))}else K("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var tn=class o extends fe{constructor(e=1,t=1,n=1,i=32,s=1,r=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:c};let l=this;i=Math.floor(i),s=Math.floor(s);let h=[],u=[],d=[],f=[],p=0,m=[],g=n/2,x=0;w(),r===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ee(u,3)),this.setAttribute("normal",new ee(d,3)),this.setAttribute("uv",new ee(f,2));function w(){let _=new y,S=new y,C=0,E=(t-e)/n;for(let T=0;T<=s;T++){let v=[],b=T/s,A=b*(t-e)+e;for(let R=0;R<=i;R++){let P=R/i,I=P*c+a,L=Math.sin(I),U=Math.cos(I);S.x=A*L,S.y=-b*n+g,S.z=A*U,u.push(S.x,S.y,S.z),_.set(L,E,U).normalize(),d.push(_.x,_.y,_.z),f.push(P,1-b),v.push(p++)}m.push(v)}for(let T=0;T<i;T++)for(let v=0;v<s;v++){let b=m[v][T],A=m[v+1][T],R=m[v+1][T+1],P=m[v][T+1];(e>0||v!==0)&&(h.push(b,A,P),C+=3),(t>0||v!==s-1)&&(h.push(A,R,P),C+=3)}l.addGroup(x,C,0),x+=C}function M(_){let S=p,C=new B,E=new y,T=0,v=_===!0?e:t,b=_===!0?1:-1;for(let R=1;R<=i;R++)u.push(0,g*b,0),d.push(0,b,0),f.push(.5,.5),p++;let A=p;for(let R=0;R<=i;R++){let I=R/i*c+a,L=Math.cos(I),U=Math.sin(I);E.x=v*U,E.y=g*b,E.z=v*L,u.push(E.x,E.y,E.z),d.push(0,b,0),C.x=L*.5+.5,C.y=U*.5*b+.5,f.push(C.x,C.y),p++}for(let R=0;R<i;R++){let P=S+R,I=A+R;_===!0?h.push(I,I+1,P):h.push(I+1,I,P),T+=3}l.addGroup(x,T,_===!0?1:2),x+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new o(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Ee=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){K("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),s=0;t.push(0);for(let r=1;r<=e;r++)n=this.getPoint(r/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,s=n.length,r;t?r=t:r=e*n[s-1];let a=0,c=s-1,l;for(;a<=c;)if(i=Math.floor(a+(c-a)/2),l=n[i]-r,l<0)a=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===r)return i/(s-1);let h=n[i],d=n[i+1]-h,f=(r-h)/d;return(i+f)/(s-1)}getTangent(e,t){let i=e-1e-4,s=e+1e-4;i<0&&(i=0),s>1&&(s=1);let r=this.getPoint(i),a=this.getPoint(s),c=t||(r.isVector2?new B:new y);return c.copy(a).sub(r).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new y,i=[],s=[],r=[],a=new y,c=new se;for(let f=0;f<=e;f++){let p=f/e;i[f]=this.getTangentAt(p,new y)}s[0]=new y,r[0]=new y;let l=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],a),r[0].crossVectors(i[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),r[f]=r[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(H(i[f-1].dot(i[f]),-1,1));s[f].applyMatrix4(c.makeRotationAxis(a,p))}r[f].crossVectors(i[f],s[f])}if(t===!0){let f=Math.acos(H(s[0].dot(s[e]),-1,1));f/=e,i[0].dot(a.crossVectors(s[0],s[e]))>0&&(f=-f);for(let p=1;p<=e;p++)s[p].applyMatrix4(c.makeRotationAxis(i[p],f*p)),r[p].crossVectors(i[p],s[p])}return{tangents:i,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},In=class extends Ee{constructor(e=0,t=0,n=1,i=1,s=0,r=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new B){let n=t,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,r=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(r?s=0:s=i),this.aClockwise===!0&&!r&&(s===i?s=-i:s=s-i);let a=this.aStartAngle+e*s,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=c-this.aX,f=l-this.aY;c=d*h-f*u+this.aX,l=d*u+f*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Li=class extends In{constructor(e,t,n,i,s,r){super(e,t,n,n,i,s,r),this.isArcCurve=!0,this.type="ArcCurve"}};function _r(){let o=0,e=0,t=0,n=0;function i(s,r,a,c){o=s,e=a,t=-3*s+3*r-2*a-c,n=2*s-2*r+a+c}return{initCatmullRom:function(s,r,a,c,l){i(r,a,l*(a-s),l*(c-r))},initNonuniformCatmullRom:function(s,r,a,c,l,h,u){let d=(r-s)/l-(a-s)/(l+h)+(a-r)/h,f=(a-r)/h-(c-r)/(h+u)+(c-a)/u;d*=h,f*=h,i(r,a,d,f)},calc:function(s){let r=s*s,a=r*s;return o+e*s+t*r+n*a}}}var xa=new y,va=new y,Us=new _r,Fs=new _r,Os=new _r,nn=class extends Ee{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new y){let n=t,i=this.points,s=i.length,r=(s-(this.closed?0:1))*e,a=Math.floor(r),c=r-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:c===0&&a===s-1&&(a=s-2,c=1);let l,h;this.closed||a>0?l=i[(a-1)%s]:(va.subVectors(i[0],i[1]).add(i[0]),l=va);let u=i[a%s],d=i[(a+1)%s];if(this.closed||a+2<s?h=i[(a+2)%s]:(xa.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=xa),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);m<1e-4&&(m=1),p<1e-4&&(p=m),g<1e-4&&(g=m),Us.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,p,m,g),Fs.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,p,m,g),Os.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,p,m,g)}else this.curveType==="catmullrom"&&(Us.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),Fs.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),Os.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(Us.calc(c),Fs.calc(c),Os.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new y().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function _a(o,e,t,n,i){let s=(n-e)*.5,r=(i-t)*.5,a=o*o,c=o*a;return(2*t-2*n+s+r)*c+(-3*t+3*n-2*s-r)*a+s*o+t}function vl(o,e){let t=1-o;return t*t*e}function _l(o,e){return 2*(1-o)*o*e}function yl(o,e){return o*o*e}function Mn(o,e,t,n){return vl(o,e)+_l(o,t)+yl(o,n)}function Sl(o,e){let t=1-o;return t*t*t*e}function Ml(o,e){let t=1-o;return 3*t*t*o*e}function bl(o,e){return 3*(1-o)*o*o*e}function wl(o,e){return o*o*o*e}function bn(o,e,t,n,i){return Sl(o,e)+Ml(o,t)+bl(o,n)+wl(o,i)}var Di=class extends Ee{constructor(e=new B,t=new B,n=new B,i=new B){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new B){let n=t,i=this.v0,s=this.v1,r=this.v2,a=this.v3;return n.set(bn(e,i.x,s.x,r.x,a.x),bn(e,i.y,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ni=class extends Ee{constructor(e=new y,t=new y,n=new y,i=new y){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new y){let n=t,i=this.v0,s=this.v1,r=this.v2,a=this.v3;return n.set(bn(e,i.x,s.x,r.x,a.x),bn(e,i.y,s.y,r.y,a.y),bn(e,i.z,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ui=class extends Ee{constructor(e=new B,t=new B){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Fi=class extends Ee{constructor(e=new y,t=new y){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new y){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new y){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Oi=class extends Ee{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,i=this.v0,s=this.v1,r=this.v2;return n.set(Mn(e,i.x,s.x,r.x),Mn(e,i.y,s.y,r.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ln=class extends Ee{constructor(e=new y,t=new y,n=new y){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new y){let n=t,i=this.v0,s=this.v1,r=this.v2;return n.set(Mn(e,i.x,s.x,r.x),Mn(e,i.y,s.y,r.y),Mn(e,i.z,s.z,r.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Bi=class extends Ee{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new B){let n=t,i=this.points,s=(i.length-1)*e,r=Math.floor(s),a=s-r,c=i[r===0?r:r-1],l=i[r],h=i[r>i.length-2?i.length-1:r+1],u=i[r>i.length-3?i.length-1:r+2];return n.set(_a(a,c.x,l.x,h.x,u.x),_a(a,c.y,l.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new B().fromArray(i))}return this}},Tl=Object.freeze({__proto__:null,ArcCurve:Li,CatmullRomCurve3:nn,CubicBezierCurve:Di,CubicBezierCurve3:Ni,EllipseCurve:In,LineCurve:Ui,LineCurve3:Fi,QuadraticBezierCurve:Oi,QuadraticBezierCurve3:Ln,SplineCurve:Bi});var sn=class o extends fe{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let s=e/2,r=t/2,a=Math.floor(n),c=Math.floor(i),l=a+1,h=c+1,u=e/a,d=t/c,f=[],p=[],m=[],g=[];for(let x=0;x<h;x++){let w=x*d-r;for(let M=0;M<l;M++){let _=M*u-s;p.push(_,-w,0),m.push(0,0,1),g.push(M/a),g.push(1-x/c)}}for(let x=0;x<c;x++)for(let w=0;w<a;w++){let M=w+l*x,_=w+l*(x+1),S=w+1+l*(x+1),C=w+1+l*x;f.push(M,_,C),f.push(_,S,C)}this.setIndex(f),this.setAttribute("position",new ee(p,3)),this.setAttribute("normal",new ee(m,3)),this.setAttribute("uv",new ee(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new o(e.width,e.height,e.widthSegments,e.heightSegments)}};var It=class o extends fe{constructor(e=1,t=32,n=16,i=0,s=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:r,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(r+a,Math.PI),l=0,h=[],u=new y,d=new y,f=[],p=[],m=[],g=[];for(let x=0;x<=n;x++){let w=[],M=x/n,_=r+M*a,S=e*Math.cos(_),C=Math.sqrt(e*e-S*S),E=0;x===0&&r===0?E=.5/t:x===n&&c===Math.PI&&(E=-.5/t);for(let T=0;T<=t;T++){let v=T/t,b=i+v*s;u.x=-C*Math.cos(b),u.y=S,u.z=C*Math.sin(b),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),g.push(v+E,1-M),w.push(l++)}h.push(w)}for(let x=0;x<n;x++)for(let w=0;w<t;w++){let M=h[x][w+1],_=h[x][w],S=h[x+1][w],C=h[x+1][w+1];(x!==0||r>0)&&f.push(M,_,C),(x!==n-1||c<Math.PI)&&f.push(_,S,C)}this.setIndex(f),this.setAttribute("position",new ee(p,3)),this.setAttribute("normal",new ee(m,3)),this.setAttribute("uv",new ee(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new o(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var vt=class o extends fe{constructor(e=1,t=.4,n=12,i=48,s=Math.PI*2,r=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:s,thetaStart:r,thetaLength:a},n=Math.floor(n),i=Math.floor(i);let c=[],l=[],h=[],u=[],d=new y,f=new y,p=new y;for(let m=0;m<=n;m++){let g=r+m/n*a;for(let x=0;x<=i;x++){let w=x/i*s;f.x=(e+t*Math.cos(g))*Math.cos(w),f.y=(e+t*Math.cos(g))*Math.sin(w),f.z=t*Math.sin(g),l.push(f.x,f.y,f.z),d.x=e*Math.cos(w),d.y=e*Math.sin(w),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(x/i),u.push(m/n)}}for(let m=1;m<=n;m++)for(let g=1;g<=i;g++){let x=(i+1)*m+g-1,w=(i+1)*(m-1)+g-1,M=(i+1)*(m-1)+g,_=(i+1)*m+g;c.push(x,w,_),c.push(w,M,_)}this.setIndex(c),this.setAttribute("position",new ee(l,3)),this.setAttribute("normal",new ee(h,3)),this.setAttribute("uv",new ee(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new o(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var Dn=class o extends fe{constructor(e=new Ln(new y(-1,-1,0),new y(-1,1,0),new y(1,1,0)),t=64,n=1,i=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:s};let r=e.computeFrenetFrames(t,s);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;let a=new y,c=new y,l=new B,h=new y,u=[],d=[],f=[],p=[];m(),this.setIndex(p),this.setAttribute("position",new ee(u,3)),this.setAttribute("normal",new ee(d,3)),this.setAttribute("uv",new ee(f,2));function m(){for(let M=0;M<t;M++)g(M);g(s===!1?t:0),w(),x()}function g(M){h=e.getPointAt(M/t,h);let _=r.normals[M],S=r.binormals[M];for(let C=0;C<=i;C++){let E=C/i*Math.PI*2,T=Math.sin(E),v=-Math.cos(E);c.x=v*_.x+T*S.x,c.y=v*_.y+T*S.y,c.z=v*_.z+T*S.z,c.normalize(),d.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,u.push(a.x,a.y,a.z)}}function x(){for(let M=1;M<=t;M++)for(let _=1;_<=i;_++){let S=(i+1)*(M-1)+(_-1),C=(i+1)*M+(_-1),E=(i+1)*M+_,T=(i+1)*(M-1)+_;p.push(S,C,T),p.push(C,E,T)}}function w(){for(let M=0;M<=t;M++)for(let _=0;_<=i;_++)l.x=M/t,l.y=_/i,f.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new o(new Tl[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function yr(o){let e={};for(let t in o){e[t]={};for(let n in o[t]){let i=o[t][n];if(ya(i))i.isRenderTargetTexture?(K("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone();else if(Array.isArray(i))if(ya(i[0])){let s=[];for(let r=0,a=i.length;r<a;r++)s[r]=i[r].clone();e[t][n]=s}else e[t][n]=i.slice();else e[t][n]=i}}return e}function me(o){let e={};for(let t=0;t<o.length;t++){let n=yr(o[t]);for(let i in n)e[i]=n[i]}return e}function ya(o){return o&&(o.isColor||o.isMatrix3||o.isMatrix4||o.isVector2||o.isVector3||o.isVector4||o.isTexture||o.isQuaternion)}function Al(o){let e=[];for(let t=0;t<o.length;t++)e.push(o[t].clone());return e}var El=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Rl=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Je=class extends Pt{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=El,this.fragmentShader=Rl,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=yr(e.uniforms),this.uniformsGroups=Al(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let r=this.uniforms[i].value;r&&r.isTexture?t.uniforms[i]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[i]={type:"m4",value:r.toArray()}:t.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new q().setHex(i.value);break;case"v2":this.uniforms[n].value=new B().fromArray(i.value);break;case"v3":this.uniforms[n].value=new y().fromArray(i.value);break;case"v4":this.uniforms[n].value=new pe().fromArray(i.value);break;case"m3":this.uniforms[n].value=new k().fromArray(i.value);break;case"m4":this.uniforms[n].value=new se().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}};var _t=class extends Pt{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new q(16777215),this.specular=new q(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new q(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ka,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ze,this.combine=Ki,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Kt(o,e){return!o||o.constructor===e?o:typeof e.BYTES_PER_ELEMENT=="number"?new e(o):Array.prototype.slice.call(o)}function di(o){return o!==void 0&&o.inTangents!==void 0&&o.outTangents!==void 0}var yt=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];n:{e:{let r;t:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=t[++n],e<i)break e}r=t.length;break t}if(!(e>=s)){let a=t[1];e<a&&(n=2,s=a);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=t[--n-1],e>=s)break e}r=n,n=0;break t}break n}for(;n<r;){let a=n+r>>>1;e<t[a]?r=a:n=a+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let r=0;r!==i;++r)t[r]=n[s+r];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},zi=class extends yt{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Js,endingEnd:Js}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,r=e+1,a=i[s],c=i[r];if(a===void 0)switch(this.getSettings_().endingStart){case $s:s=e,a=2*t-n;break;case Ks:s=i.length-2,a=t+i[s]-i[s+1];break;default:s=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case $s:r=e,c=2*n-t;break;case Ks:r=1,c=n+i[1]-i[0];break;default:r=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(i-t),m=p*p,g=m*p,x=-d*g+2*d*m-d*p,w=(1+d)*g+(-1.5-2*d)*m+(-.5+d)*p+1,M=(-1-f)*g+(1.5+f)*m+.5*p,_=f*g-f*m;for(let S=0;S!==a;++S)s[S]=x*r[h+S]+w*r[l+S]+M*r[c+S]+_*r[u+S];return s}},ki=class extends yt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(i-t),u=1-h;for(let d=0;d!==a;++d)s[d]=r[l+d]*u+r[c+d]*h;return s}},Gi=class extends yt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},Vi=class extends yt{interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-t)/(i-t),m=1-p;for(let g=0;g!==a;++g)s[g]=r[l+g]*m+r[c+g]*p;return s}let d=a*2,f=e-1;for(let p=0;p!==a;++p){let m=r[l+p],g=r[c+p],x=f*d+p*2,w=u[x],M=u[x+1],_=e*d+p*2,S=h[_],C=h[_+1],E=Pl(n,t,w,S,i);s[p]=Za(E,m,M,C,g)}return s}};function Za(o,e,t,n,i){let s=1-o;return s*s*s*e+3*s*s*o*t+3*s*o*o*n+o*o*o*i}function Cl(o,e,t,n,i){let s=1-o;return 3*s*s*(t-e)+6*s*o*(n-t)+3*o*o*(i-n)}function Pl(o,e,t,n,i){let s=(o-e)/(i-e);for(let r=0;r<8;r++){let a=Za(s,e,t,n,i)-o;if(Math.abs(a)<1e-10)break;let c=Cl(s,e,t,n,i);if(Math.abs(c)<1e-10)break;s=Math.max(0,Math.min(1,s-a/c))}return s}var Me=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Kt(t,this.TimeBufferType),this.values=Kt(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Kt(e.times,Array),values:Kt(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i),di(e.settings)&&(n.settings={inTangents:Kt(e.settings.inTangents,Array),outTangents:Kt(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Gi(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ki(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new zi(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Vi(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Tn:t=this.InterpolantFactoryMethodDiscrete;break;case yi:t=this.InterpolantFactoryMethodLinear;break;case mi:t=this.InterpolantFactoryMethodSmooth;break;case Zs:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return K("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Tn;case this.InterpolantFactoryMethodLinear:return yi;case this.InterpolantFactoryMethodSmooth:return mi;case this.InterpolantFactoryMethodBezier:return Zs}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e;di(this.settings)&&(Sa(this.settings.inTangents,e),Sa(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e;di(this.settings)&&(Ma(this.settings.inTangents,e),Ma(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,i=n.length,s=0,r=i-1;for(;s!==i&&n[s]<e;)++s;for(;r!==-1&&n[r]>t;)--r;if(++r,s!==0||r!==i){s>=r&&(r=Math.max(r,1),s=r-1);let a=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*a,r*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Q("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(Q("KeyframeTrack: Track is empty.",this),e=!1);let r=null;for(let a=0;a!==s;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){Q("KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(r!==null&&r>c){Q("KeyframeTrack: Out of order keys.",this,a,c,r),e=!1;break}r=c}if(i!==void 0&&Bo(i))for(let a=0,c=i.length;a!==c;++a){let l=i[a];if(isNaN(l)){Q("KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===mi,s=e.length-1,r=1;for(let a=1;a<s;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(i)c=!0;else{let u=a*n,d=u-n,f=u+n;for(let p=0;p!==n;++p){let m=t[u+p];if(m!==t[d+p]||m!==t[f+p]){c=!0;break}}}if(c){if(a!==r){e[r]=e[a];let u=a*n,d=r*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++r}}if(s>0){e[r]=e[s];for(let a=s*n,c=r*n,l=0;l!==n;++l)t[c+l]=t[a+l];++r}return r!==e.length?(this.times=e.slice(0,r),this.values=t.slice(0,r*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,di(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function Sa(o,e){for(let t=0,n=o.length;t!==n;t+=2)o[t]+=e}function Ma(o,e){for(let t=0,n=o.length;t!==n;t+=2)o[t]*=e}Me.prototype.ValueTypeName="";Me.prototype.TimeBufferType=Float32Array;Me.prototype.ValueBufferType=Float32Array;Me.prototype.DefaultInterpolation=yi;var St=class extends Me{constructor(e,t,n){super(e,t,n)}};St.prototype.ValueTypeName="bool";St.prototype.ValueBufferType=Array;St.prototype.DefaultInterpolation=Tn;St.prototype.InterpolantFactoryMethodLinear=void 0;St.prototype.InterpolantFactoryMethodSmooth=void 0;var Hi=class extends Me{constructor(e,t,n,i){super(e,t,n,i)}};Hi.prototype.ValueTypeName="color";var Wi=class extends Me{constructor(e,t,n,i){super(e,t,n,i)}};Wi.prototype.ValueTypeName="number";var Xi=class extends yt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=(n-t)/(i-t),l=e*a;for(let h=l+a;l!==h;l+=4)_e.slerpFlat(s,0,r,l-a,r,l,c);return s}},Nn=class extends Me{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new Xi(this.times,this.values,this.getValueSize(),e)}};Nn.prototype.ValueTypeName="quaternion";Nn.prototype.InterpolantFactoryMethodSmooth=void 0;var Mt=class extends Me{constructor(e,t,n){super(e,t,n)}};Mt.prototype.ValueTypeName="string";Mt.prototype.ValueBufferType=Array;Mt.prototype.DefaultInterpolation=Tn;Mt.prototype.InterpolantFactoryMethodLinear=void 0;Mt.prototype.InterpolantFactoryMethodSmooth=void 0;var qi=class extends Me{constructor(e,t,n,i){super(e,t,n,i)}};qi.prototype.ValueTypeName="vector";var Yi=class{constructor(e,t,n){let i=this,s=!1,r=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,s===!1&&i.onStart!==void 0&&i.onStart(h,r,a),s=!0},this.itemEnd=function(h){r++,i.onProgress!==void 0&&i.onProgress(h,r,a),r===a&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let f=l[u],p=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Ja=new Yi,Zi=class{constructor(e){this.manager=e!==void 0?e:Ja,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Zi.DEFAULT_MATERIAL_NAME="__DEFAULT";var Un=class extends de{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new q(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Lt=class extends Un{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(de.DEFAULT_UP),this.updateMatrix(),this.groundColor=new q(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Bs=new se,ba=new y,wa=new y,Ji=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new B(512,512),this.mapType=fr,this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ri,this._frameExtents=new B(1,1),this._viewportCount=1,this._viewports=[new pe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;ba.setFromMatrixPosition(e.matrixWorld),t.position.copy(ba),wa.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(wa),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){Bs.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Bs,e.coordinateSystem,e.reversedDepth);let s=this._frameExtents,r=i?i.z/s.x:1,a=i?i.w/s.y:1,c=i?i.x/s.x:0,l=i?i.y/s.y:0;e.coordinateSystem===An||e.reversedDepth?t.set(.5*r,0,0,.5*r+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):t.set(.5*r,0,0,.5*r+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),t.multiply(Bs)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},fi=new y,pi=new _e,Oe=new y,rn=class extends de{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=pt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(fi,pi,Oe),Oe.x===1&&Oe.y===1&&Oe.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(fi,pi,Oe.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(fi,pi,Oe),Oe.x===1&&Oe.y===1&&Oe.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(fi,pi,Oe.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},dt=new y,Ta=new B,Aa=new B,Fn=class extends rn{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=En*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(yn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return En*2*Math.atan(Math.tan(yn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){dt.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(dt.x,dt.y).multiplyScalar(-e/dt.z),dt.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(dt.x,dt.y).multiplyScalar(-e/dt.z)}getViewSize(e,t){return this.getViewBounds(e,Ta,Aa),t.subVectors(Aa,Ta)}setViewOffset(e,t,n,i,s,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(yn*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i,r=this.view;if(this.view!==null&&this.view.enabled){let c=r.fullWidth,l=r.fullHeight;s+=r.offsetX*i/c,t-=r.offsetY*n/l,i*=r.width/c,n*=r.height/l}let a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var $i=class extends rn{constructor(e=-1,t=1,n=1,i=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-e,r=n+e,a=i+t,c=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},tr=class extends Ji{constructor(){super(new $i(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Dt=class extends Un{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(de.DEFAULT_UP),this.updateMatrix(),this.target=new de,this.shadow=new tr}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Sr="\\[\\]\\.:\\/",Il=new RegExp("["+Sr+"]","g"),Mr="[^"+Sr+"]",Ll="[^"+Sr.replace("\\.","")+"]",Dl=/((?:WC+[\/:])*)/.source.replace("WC",Mr),Nl=/(WCOD+)?/.source.replace("WCOD",Ll),Ul=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Mr),Fl=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Mr),Ol=new RegExp("^"+Dl+Nl+Ul+Fl+"$"),Bl=["material","materials","bones","map"],nr=class{constructor(e,t,n){let i=n||$.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},$=class o{constructor(e,t,n){this.path=t,this.parsedPath=n||o.parseTrackName(t),this.node=o.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new o.Composite(e,t,n):new o(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Il,"")}static parseTrackName(e){let t=Ol.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);Bl.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let r=0;r<s.length;r++){let a=s[r];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=o.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){K("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Q("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Q("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Q("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Q("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Q("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Q("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Q("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let r=e[i];if(r===void 0){let l=t.nodeName;Q("PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){Q("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Q("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(c=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};$.Composite=nr;$.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};$.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};$.prototype.GetterByBindingType=[$.prototype._getValue_direct,$.prototype._getValue_array,$.prototype._getValue_arrayElement,$.prototype._getValue_toArray];$.prototype.SetterByBindingTypeAndVersioning=[[$.prototype._setValue_direct,$.prototype._setValue_direct_setNeedsUpdate,$.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[$.prototype._setValue_array,$.prototype._setValue_array_setNeedsUpdate,$.prototype._setValue_array_setMatrixWorldNeedsUpdate],[$.prototype._setValue_arrayElement,$.prototype._setValue_arrayElement_setNeedsUpdate,$.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[$.prototype._setValue_fromArray,$.prototype._setValue_fromArray_setNeedsUpdate,$.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var td=new Float32Array(1);var ir=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){let s=this.elements;return s[0]=e,s[2]=t,s[1]=n,s[3]=i,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?K("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");var kl=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Gl=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Vl=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Hl=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Wl=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Xl=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ql=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Yl=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Zl=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Jl=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,$l=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Kl=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,jl=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ql=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ec=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,tc=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,nc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ic=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,sc=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,rc=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ac=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,oc=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,lc=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,cc=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,hc=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,uc=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,dc=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,fc=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,pc=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,mc="gl_FragColor = linearToOutputTexel( gl_FragColor );",gc=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,xc=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,vc=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,_c=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,yc=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Sc=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Mc=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,bc=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,wc=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Tc=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ac=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Ec=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Rc=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Cc=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Pc=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Ic=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Lc=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Dc=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Nc=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Uc=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fc=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Oc=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Bc=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,zc=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,kc=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Gc=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Vc=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Hc=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wc=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xc=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,qc=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Yc=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Zc=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Jc=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$c=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Kc=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,jc=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Qc=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,eh=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,th=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,nh=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ih=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,sh=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,rh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ah=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,oh=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,lh=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,ch=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,hh=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,uh=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,dh=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,fh=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ph=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,mh=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,gh=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,xh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,vh=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,_h=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,yh=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Sh=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Mh=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,bh=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,wh=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Th=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ah=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Eh=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Rh=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ch=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ph=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ih=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Lh=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Dh=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Nh=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Uh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Fh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Oh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Bh=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,zh=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,kh=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vh=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Wh=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xh=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,qh=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Yh=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Zh=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Jh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,$h=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kh=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,jh=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Qh=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,eu=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tu=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,nu=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,iu=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,su=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ru=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,au=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ou=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lu=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cu=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,hu=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,uu=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,du=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fu=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,pu=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,mu=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gu=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,xu=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,vu=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,W={alphahash_fragment:kl,alphahash_pars_fragment:Gl,alphamap_fragment:Vl,alphamap_pars_fragment:Hl,alphatest_fragment:Wl,alphatest_pars_fragment:Xl,aomap_fragment:ql,aomap_pars_fragment:Yl,batching_pars_vertex:Zl,batching_vertex:Jl,begin_vertex:$l,beginnormal_vertex:Kl,bsdfs:jl,iridescence_fragment:Ql,bumpmap_pars_fragment:ec,clipping_planes_fragment:tc,clipping_planes_pars_fragment:nc,clipping_planes_pars_vertex:ic,clipping_planes_vertex:sc,color_fragment:rc,color_pars_fragment:ac,color_pars_vertex:oc,color_vertex:lc,common:cc,defaultnormal_vertex:hc,displacementmap_pars_vertex:uc,displacementmap_vertex:dc,emissivemap_fragment:fc,emissivemap_pars_fragment:pc,colorspace_fragment:mc,colorspace_pars_fragment:gc,envmap_fragment:xc,envmap_common_pars_fragment:vc,envmap_pars_fragment:_c,envmap_pars_vertex:yc,envmap_physical_pars_fragment:Ic,envmap_vertex:Sc,fog_vertex:Mc,fog_pars_vertex:bc,fog_fragment:wc,fog_pars_fragment:Tc,gradientmap_pars_fragment:Ac,lightmap_pars_fragment:Ec,lights_lambert_fragment:Rc,lights_lambert_pars_fragment:Cc,lights_pars_begin:Pc,lights_toon_fragment:Lc,lights_toon_pars_fragment:Dc,lights_phong_fragment:Nc,lights_phong_pars_fragment:Uc,lights_physical_fragment:Fc,lights_physical_pars_fragment:Oc,lights_fragment_begin:Bc,lights_fragment_maps:zc,lights_fragment_end:kc,lightprobes_pars_fragment:Gc,logdepthbuf_fragment:Vc,logdepthbuf_pars_fragment:Hc,logdepthbuf_pars_vertex:Wc,logdepthbuf_vertex:Xc,map_fragment:qc,map_pars_fragment:Yc,map_particle_fragment:Zc,map_particle_pars_fragment:Jc,metalnessmap_fragment:$c,metalnessmap_pars_fragment:Kc,morphinstance_vertex:jc,morphcolor_vertex:Qc,morphnormal_vertex:eh,morphtarget_pars_vertex:th,morphtarget_vertex:nh,normal_fragment_begin:ih,normal_fragment_maps:sh,normal_pars_fragment:rh,normal_pars_vertex:ah,normal_vertex:oh,normalmap_pars_fragment:lh,clearcoat_normal_fragment_begin:ch,clearcoat_normal_fragment_maps:hh,clearcoat_pars_fragment:uh,iridescence_pars_fragment:dh,opaque_fragment:fh,packing:ph,premultiplied_alpha_fragment:mh,project_vertex:gh,dithering_fragment:xh,dithering_pars_fragment:vh,roughnessmap_fragment:_h,roughnessmap_pars_fragment:yh,shadowmap_pars_fragment:Sh,shadowmap_pars_vertex:Mh,shadowmap_vertex:bh,shadowmask_pars_fragment:wh,skinbase_vertex:Th,skinning_pars_vertex:Ah,skinning_vertex:Eh,skinnormal_vertex:Rh,specularmap_fragment:Ch,specularmap_pars_fragment:Ph,tonemapping_fragment:Ih,tonemapping_pars_fragment:Lh,transmission_fragment:Dh,transmission_pars_fragment:Nh,uv_pars_fragment:Uh,uv_pars_vertex:Fh,uv_vertex:Oh,worldpos_vertex:Bh,background_vert:zh,background_frag:kh,backgroundCube_vert:Gh,backgroundCube_frag:Vh,cube_vert:Hh,cube_frag:Wh,depth_vert:Xh,depth_frag:qh,distance_vert:Yh,distance_frag:Zh,equirect_vert:Jh,equirect_frag:$h,linedashed_vert:Kh,linedashed_frag:jh,meshbasic_vert:Qh,meshbasic_frag:eu,meshlambert_vert:tu,meshlambert_frag:nu,meshmatcap_vert:iu,meshmatcap_frag:su,meshnormal_vert:ru,meshnormal_frag:au,meshphong_vert:ou,meshphong_frag:lu,meshphysical_vert:cu,meshphysical_frag:hu,meshtoon_vert:uu,meshtoon_frag:du,points_vert:fu,points_frag:pu,shadow_vert:mu,shadow_frag:gu,sprite_vert:xu,sprite_frag:vu},N={common:{diffuse:{value:new q(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new k},alphaMap:{value:null},alphaMapTransform:{value:new k},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new k}},envmap:{envMap:{value:null},envMapRotation:{value:new k},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new k}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new k}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new k},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new k},normalScale:{value:new B(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new k},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new k}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new k}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new k}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new q(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new q(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new k},alphaTest:{value:0},uvTransform:{value:new k}},sprite:{diffuse:{value:new q(16777215)},opacity:{value:1},center:{value:new B(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new k},alphaMap:{value:null},alphaMapTransform:{value:new k},alphaTest:{value:0}}},$a={basic:{uniforms:me([N.common,N.specularmap,N.envmap,N.aomap,N.lightmap,N.fog]),vertexShader:W.meshbasic_vert,fragmentShader:W.meshbasic_frag},lambert:{uniforms:me([N.common,N.specularmap,N.envmap,N.aomap,N.lightmap,N.emissivemap,N.bumpmap,N.normalmap,N.displacementmap,N.fog,N.lights,{emissive:{value:new q(0)},envMapIntensity:{value:1}}]),vertexShader:W.meshlambert_vert,fragmentShader:W.meshlambert_frag},phong:{uniforms:me([N.common,N.specularmap,N.envmap,N.aomap,N.lightmap,N.emissivemap,N.bumpmap,N.normalmap,N.displacementmap,N.fog,N.lights,{emissive:{value:new q(0)},specular:{value:new q(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:W.meshphong_vert,fragmentShader:W.meshphong_frag},standard:{uniforms:me([N.common,N.envmap,N.aomap,N.lightmap,N.emissivemap,N.bumpmap,N.normalmap,N.displacementmap,N.roughnessmap,N.metalnessmap,N.fog,N.lights,{emissive:{value:new q(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:W.meshphysical_vert,fragmentShader:W.meshphysical_frag},toon:{uniforms:me([N.common,N.aomap,N.lightmap,N.emissivemap,N.bumpmap,N.normalmap,N.displacementmap,N.gradientmap,N.fog,N.lights,{emissive:{value:new q(0)}}]),vertexShader:W.meshtoon_vert,fragmentShader:W.meshtoon_frag},matcap:{uniforms:me([N.common,N.bumpmap,N.normalmap,N.displacementmap,N.fog,{matcap:{value:null}}]),vertexShader:W.meshmatcap_vert,fragmentShader:W.meshmatcap_frag},points:{uniforms:me([N.points,N.fog]),vertexShader:W.points_vert,fragmentShader:W.points_frag},dashed:{uniforms:me([N.common,N.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:W.linedashed_vert,fragmentShader:W.linedashed_frag},depth:{uniforms:me([N.common,N.displacementmap]),vertexShader:W.depth_vert,fragmentShader:W.depth_frag},normal:{uniforms:me([N.common,N.bumpmap,N.normalmap,N.displacementmap,{opacity:{value:1}}]),vertexShader:W.meshnormal_vert,fragmentShader:W.meshnormal_frag},sprite:{uniforms:me([N.sprite,N.fog]),vertexShader:W.sprite_vert,fragmentShader:W.sprite_frag},background:{uniforms:{uvTransform:{value:new k},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:W.background_vert,fragmentShader:W.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new k}},vertexShader:W.backgroundCube_vert,fragmentShader:W.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:W.cube_vert,fragmentShader:W.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:W.equirect_vert,fragmentShader:W.equirect_frag},distance:{uniforms:me([N.common,N.displacementmap,{referencePosition:{value:new y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:W.distance_vert,fragmentShader:W.distance_frag},shadow:{uniforms:me([N.lights,N.fog,{color:{value:new q(0)},opacity:{value:1}}]),vertexShader:W.shadow_vert,fragmentShader:W.shadow_frag}};$a.physical={uniforms:me([$a.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new k},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new k},clearcoatNormalScale:{value:new B(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new k},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new k},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new k},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new k},sheen:{value:0},sheenColor:{value:new q(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new k},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new k},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new k},transmissionSamplerSize:{value:new B},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new k},attenuationDistance:{value:0},attenuationColor:{value:new q(0)},specularColor:{value:new q(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new k},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new k},anisotropyVector:{value:new B},anisotropyMap:{value:null},anisotropyMapTransform:{value:new k}}]),vertexShader:W.meshphysical_vert,fragmentShader:W.meshphysical_frag};var _u=new k;_u.set(-1,0,0,0,1,0,0,0,1);var D0={[rr]:"LINEAR_TONE_MAPPING",[ar]:"REINHARD_TONE_MAPPING",[or]:"CINEON_TONE_MAPPING",[lr]:"ACES_FILMIC_TONE_MAPPING",[hr]:"AGX_TONE_MAPPING",[ur]:"NEUTRAL_TONE_MAPPING",[cr]:"CUSTOM_TONE_MAPPING"};var N0=new Float32Array(16),U0=new Float32Array(9),F0=new Float32Array(4);var O0={[rr]:"Linear",[ar]:"Reinhard",[or]:"Cineon",[lr]:"ACESFilmic",[hr]:"AgX",[ur]:"Neutral",[cr]:"Custom"};var B0={[Ea]:"SHADOWMAP_TYPE_PCF",[Ra]:"SHADOWMAP_TYPE_VSM"};var z0={[Fa]:"ENVMAP_MODE_REFRACTION"};var k0={[Ki]:"ENVMAP_BLENDING_MULTIPLY",[Na]:"ENVMAP_BLENDING_MIX",[Ua]:"ENVMAP_BLENDING_ADD"};var yu=new k;yu.set(-1,0,0,0,1,0,0,0,1);var G0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);function Ka(){let e=new Uint8Array(1769472),t=54764,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296;function i(h){let u=Float32Array.from({length:h**3},n),d=Array.from({length:96},(m,g)=>{let x=g*h/96,w=Math.floor(x),M=x-w;return[w,(w+1)%h,M*M*(3-2*M)]}),f=new Float32Array(96**3),p=0;for(let[m,g,x]of d)for(let[w,M,_]of d){let S=h*(m*h+w),C=h*(m*h+M),E=h*(g*h+w),T=h*(g*h+M);for(let[v,b,A]of d){let R=(u[S+v]*(1-_)+u[C+v]*_)*(1-x)+(u[E+v]*(1-_)+u[T+v]*_)*x,P=(u[S+b]*(1-_)+u[C+b]*_)*(1-x)+(u[E+b]*(1-_)+u[T+b]*_)*x;f[p++]=R+(P-R)*A}}return f}let s=i(6),r=i(13),a=i(25),c=i(47);for(let h=0;h<s.length;h++)e[2*h]=255*(.67*s[h]+.33*r[h]),e[2*h+1]=255*(.65*a[h]+.35*c[h]);let l=new Rn(e,96,96,96);return l.format=pr,l.wrapS=l.wrapT=l.wrapR=wn,l.minFilter=l.magFilter=ji,l.needsUpdate=!0,l}var ja=`
precision highp sampler3D;
uniform sampler3D field;
uniform vec3 sun;
uniform float cover,plume,haze;
uniform int steps;
varying vec2 uv0;
vec2 tex(vec3 p){return texture(field,p).rg;}
float weather(vec3 p,float h){
 vec3 q=p*vec3(.098,.164,.098);
 vec2 a=tex(q);
 vec2 b=tex(q.zxy*2.37+a.r*.083+vec3(.77,.71,.18));
 float m=.48*a.r+.18*a.g+.24*b.r+.10*b.g;
 float height=1.18*abs(h-.5);
 return (m-.67+.31*cover-.67*height*height)*6.5;
}
float density(vec3 p,float h){
 float base=weather(p,h);
 if(base<-.17)return 0.;
 vec2 f=tex(p.yxz*.803);
 vec2 g=tex(p.zyx*2.2+f.x*.036);
 float ridges=abs(f.x-.43)+.55*abs(g.x-.52);
 return smoothstep(-.085,.69,base+.075-1.05*ridges+.4*(f.y-.5)+.19*(g.y-.5));
}
float shadow(vec3 p,float h,float dh){
 float s=0.,r=.056;
 for(int i=0;i<5;i++){
   s+=clamp(weather(p+sun*r,h+sun.y*r*dh)-.1,.0,1.)*r;
   r*=2.02;
 }
 return s;
}
void main(){
 float a=(uv0.x-.5)*6.2831853,el=(uv0.y-.5)*3.14159265;
 vec3 d=vec3(sin(a)*cos(el),sin(el),-cos(a)*cos(el));
 float mu=max(0.,dot(d,sun));
 float sunset=1.-smoothstep(.015,.39,sun.y);
 vec3 gold=mix(vec3(1.,.959,.86),vec3(1.34,.53,.215),sunset);
 vec3 horizon=mix(vec3(.64,.94,1.43),vec3(1.44,.52,.24),sunset*.77);
 vec3 blue=mix(vec3(.019,.105,.39),vec3(.069,.065,.185),sunset);
 vec3 sky=mix(blue,horizon,exp(-4.3*max(.0,d.y)));
 sky+=gold*(pow(mu,9.)*.23+pow(mu,65.)*.6+pow(mu,580.)*1.6);
 // Wind-stretched cirrus at a much higher altitude.
 vec3 p=d/max(.057,d.y);
 vec2 v=tex(p*vec3(.034,.12,.19)+.41);
 float wisps=tex(p*vec3(.108,.34,.47)+.095*v.x).x;
 float thin=smoothstep(.453,.88,.52*v.x+.16*v.y+.32*wisps);
 sky=mix(sky,1.67*gold,thin*smoothstep(.012,.22,d.y)*.45*plume);
 bool low=d.y<0.;
 float y=abs(d.y),dy=max(.053,y);
 float floorY=low?1.26:1.28,thick=low?1.38:.97;
 float start=floorY/dy,span=min(27.,thick/dy);
 float ds=span/float(steps);
 float jitter=fract(52.982*.999996*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec3 col=vec3(0.);
 float through=1.;
 vec3 ambient=mix(vec3(.063,.14,.302),vec3(.089,.053,.105),sunset);
 float highlight=1.+.51*pow(mu,7.)+2.7*pow(mu,96.);
 for(int i=0;i<72;i++){
   if(i>=steps||through<.009||start>27.)break;
   float t=start+(float(i)+jitter)*ds;
   vec3 x=d*t;
   float h=low?(floorY+thick+x.y)/thick:(x.y-floorY)/thick;
   // Higher bases on the upper layer leave windows of blue sky.
   float rho=density(x+vec3(0.,low?1.5:6.,0.),h);
   if(rho<.001)continue;
   float tau=shadow(x+vec3(0.,low?1.5:6.,0.),h,1./thick);
   float direct=exp(-12.*tau)+.13*exp(-2.9*tau);
   float side=tex(x*vec3(.71,.95,.71)).x;
   vec3 energy=ambient*(.36+.84*h)+gold*highlight*(1.14*direct+.008)*(.63+.64*side);
   energy*=.57+.43*exp(-1.6*rho);
   float fog=1.-exp(-t*(.016+.038*haze));
   energy=mix(energy,horizon,fog);
   float opacity=1.-exp(-rho*ds*18.);
   col+=energy*(through*opacity);
   through*=1.-opacity;
 }
 vec3 beyond=low?mix(vec3(.05,.124,.234),horizon,exp(-4.*y)):sky;
 vec3 light=col+through*beyond;
 if(low){
   vec3 distant=d*4.7/dy;
   float broken=tex(distant*.17).x+.44*tex(distant*.6).y;
   light+=through*gold*.39*smoothstep(.29,1.04,broken);
 }
 float farCloud=tex(d*13.+.7).x*.037+tex(d*5.).x*.048-.024;
 vec3 bank=mix(horizon,1.02*gold,smoothstep(.0,.042,farCloud-d.y)*.5);
 light=mix(bank,light,smoothstep(.025,.098,y));
 gl_FragColor=vec4(clamp(light/4.,0.,1.),through);
}`;var br=`
uniform sampler2D upperSky;
uniform vec2 cloudMotion;
vec4 weatherMap(vec3 d){
 vec3 q=normalize(d+vec3(.0019,0.,-.00063)*cloudMotion.y*abs(d.y));
 vec2 uv=vec2(atan(q.x,-q.z)*.15915494+.5,asin(clamp(q.y,.0,1.))*.63661977);
 return texture(upperSky,uv);
}
`;function Qa(o,e){let t=Ka(),n=o.createTexture(),i=o.createTexture(),s=o.createFramebuffer();o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_3D,n),o.texImage3D(o.TEXTURE_3D,0,o.RG8,96,96,96,0,o.RG,o.UNSIGNED_BYTE,t.image.data),t.dispose();for(let u of[o.TEXTURE_WRAP_S,o.TEXTURE_WRAP_T,o.TEXTURE_WRAP_R])o.texParameteri(o.TEXTURE_3D,u,o.REPEAT);o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,i);let r=3072,a=768;o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,r,a,0,o.RGBA,o.UNSIGNED_BYTE,null),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.bindFramebuffer(o.FRAMEBUFFER,s),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,i,0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.activeTexture(o.TEXTURE0);let c=`#version 300 es
precision highp float;precision highp int;
`,{program:l,loc:h}=e(c+`out vec2 uv0;void main(){
 vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv0=vec2(uv.x,.5+.5*uv.y);
 gl_Position=vec4(uv*2.-1.,0.,1.);}`,c+`out vec4 outDome;
`+ja.replace("varying vec2","in vec2").replace("gl_FragColor","outDome"));return{paint(u,d,f,p){o.useProgram(l),o.bindVertexArray(null),o.bindFramebuffer(o.FRAMEBUFFER,s),o.viewport(0,0,r,a),o.disable(o.DEPTH_TEST),o.disable(o.BLEND),o.disable(o.CULL_FACE),o.uniform1i(h.field,2),o.uniform1i(h.steps,54),o.uniform1f(h.cover,d),o.uniform1f(h.plume,f),o.uniform1f(h.haze,p),o.uniform3f(h.sun,u.x,Math.abs(u.y),u.z),o.drawArrays(o.TRIANGLES,0,3),o.bindFramebuffer(o.FRAMEBUFFER,null),o.viewport(0,0,o.drawingBufferWidth,o.drawingBufferHeight),o.enable(o.DEPTH_TEST)},dispose(){o.deleteTexture(n),o.deleteTexture(i),o.deleteProgram(l),o.deleteFramebuffer(s)}}}var wr=`
#ifndef saturate
// <common> may have defined saturate() already
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif

uniform float toneMappingExposure;

// exposure only
vec3 LinearToneMapping( vec3 color ) {

	return saturate( toneMappingExposure * color );

}

// source: https://www.cs.utah.edu/docs/techreports/2002/pdf/UUCS-02-001.pdf
vec3 ReinhardToneMapping( vec3 color ) {

	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );

}

// source: http://filmicworlds.com/blog/filmic-tonemapping-operators/
vec3 CineonToneMapping( vec3 color ) {

	// filmic operator by Jim Hejl and Richard Burgess-Dawson
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );

}

// source: https://github.com/selfshadow/ltc_code/blob/master/webgl/shaders/ltc/ltc_blit.fs
vec3 RRTAndODTFit( vec3 v ) {

	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;

}

// this implementation of ACES is modified to accommodate a brighter viewing environment.
// the scale factor of 1/0.6 is subjective. see discussion in #19621.

vec3 ACESFilmicToneMapping( vec3 color ) {

	// sRGB => XYZ => D65_2_D60 => AP1 => RRT_SAT
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ), // transposed from source
		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);

	// ODT_SAT => XYZ => D60_2_D65 => sRGB
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ), // transposed from source
		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);

	color *= toneMappingExposure / 0.6;

	color = ACESInputMat * color;

	// Apply RRT and ODT
	color = RRTAndODTFit( color );

	color = ACESOutputMat * color;

	// Clamp to [0, 1]
	return saturate( color );

}

// Matrices for rec 2020 <> rec 709 color space conversion
// matrix provided in row-major order so it has been transposed
// https://www.itu.int/pub/R-REP-BT.2407-2017
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);

const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);

// https://iolite-engine.com/blog_posts/minimal_agx_implementation
// Mean error^2: 3.6705141e-06
vec3 agxDefaultContrastApprox( vec3 x ) {

	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;

	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;

}

// AgX Tone Mapping implementation based on Filament, which in turn is based
// on Blender's implementation using rec 2020 primaries
// https://github.com/google/filament/pull/7236
// Inputs and outputs are encoded as Linear-sRGB.

vec3 AgXToneMapping( vec3 color ) {

	// AgX constants
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);

	// explicit AgXOutsetMatrix generated from Filaments AgXOutsetMatrixInv
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);

	// LOG2_MIN      = -10.0
	// LOG2_MAX      =  +6.5
	// MIDDLE_GRAY   =  0.18
	const float AgxMinEv = - 12.47393;  // log2( pow( 2, LOG2_MIN ) * MIDDLE_GRAY )
	const float AgxMaxEv = 4.026069;    // log2( pow( 2, LOG2_MAX ) * MIDDLE_GRAY )

	color *= toneMappingExposure;

	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;

	color = AgXInsetMatrix * color;

	// Log2 encoding
	color = max( color, 1e-10 ); // avoid 0 or negative numbers for log2
	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );

	color = clamp( color, 0.0, 1.0 );

	// Apply sigmoid
	color = agxDefaultContrastApprox( color );

	// Apply AgX look
	// v = agxLook(v, look);

	color = AgXOutsetMatrix * color;

	// Linearize
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );

	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;

	// Gamut mapping. Simple clamp for now.
	color = clamp( color, 0.0, 1.0 );

	return color;

}

// https://modelviewer.dev/examples/tone-mapping

vec3 NeutralToneMapping( vec3 color ) {

	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;

	color *= toneMappingExposure;

	float x = min( color.r, min( color.g, color.b ) );

	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;

	color -= offset;

	float peak = max( color.r, max( color.g, color.b ) );

	if ( peak < StartCompression ) return color;

	float d = 1. - StartCompression;

	float newPeak = 1. - d * d / ( peak + d - StartCompression );

	color *= newPeak / peak;

	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );

	return mix( color, vec3( newPeak ), g );

}

vec3 CustomToneMapping( vec3 color ) { return color; }
`;var Tr=`

vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}

vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}

vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}

`;var eo=`#version 300 es
precision highp float;precision highp int;
`,Su=eo+`
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec3 color;
uniform mat4 projectionMatrix,viewMatrix,modelMatrix;
uniform vec3 cameraPosition;
`,Mu=eo+wr+Tr+`
uniform vec3 cameraPosition;
uniform mat4 viewMatrix;
vec4 displayRGB(vec4 c){return sRGBTransferOETF(vec4(ACESFilmicToneMapping(c.rgb),c.a));}
`,bu=`
layout(location=4) in float neck;
uniform vec3 neckAngle,neckOffset;
out vec3 n,wp,rgb;
out vec2 st;
mat2 swivel(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
vec3 turn(vec3 v,vec3 r){
 v.xy=swivel(r.z)*v.xy;
 v.yz=swivel(r.x)*v.yz;
 v.zx=swivel(r.y)*v.zx;
 return v;
}
void main(){
 vec3 p=position;
 n=normal;
 if(neck>0.){
   // Match the head's YXZ transform at the seam. Ease into the shoulders.
   vec3 r=neckAngle*neck;
   r.y+=.64*neckAngle.y*neck*(1.-neck)/(neck+.19)*smoothstep(.35,2.1,abs(neckAngle.y));
   p=turn(p,r)+neckOffset*neck;
   n=turn(n,r);
 }
 wp=(modelMatrix*vec4(p,1.)).xyz;
 n=mat3(modelMatrix)*n;
 st=uv;rgb=color;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`,wu=`
in vec3 n,wp,rgb;
in vec2 st;
uniform vec3 lightDir,lightRGB,upper,lower,diffuse,specular;
uniform float gloss,alpha;
uniform int textureMode,rider;
uniform mat4 riderPose;
uniform sampler2D decal;
out vec4 outColor;
// Soft shadows from each seated rider, evaluated only on their own
// inflatable. No shadow map, second pass or light on the movie itself.
float shadeFrom(vec3 offset,float radius){
 float along=max(0.,dot(offset,lightDir));
 vec3 miss=offset-lightDir*along;
 float extent=radius+.21*along;
 return (1.-smoothstep(.15,1.14,dot(miss,miss)/(extent*extent)))*smoothstep(-radius,0.,dot(offset,lightDir));
}
void main(){
 vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
 vec3 V=normalize(cameraPosition-wp),H=normalize(lightDir+V);
 vec3 alb=diffuse*(textureMode==1?texture(decal,st).rgb:rgb);
 float nl=max(0.,dot(N,lightDir));
 vec3 hemi=mix(lower,upper,.5+.5*N.y);
 if(textureMode==2){
   outColor=displayRGB(vec4(rgb*(hemi+nl*lightRGB)*.318309886,alpha));
   return;
 }
 float h=max(.0,dot(N,H)),v=clamp(dot(V,H),.0,1.);
 vec3 fresnel=mix(specular,vec3(1.),exp2((-5.55473*v-6.98316)*v));
 vec3 lobe=.25*fresnel*(.5*gloss+1.)*pow(h,gloss);
 vec3 lit=(alb*hemi+nl*lightRGB*(alb+lobe))*.318309886;
 if(textureMode==0){
   // Glossy vinyl catches a broad sky reflection and a streak near the horizon.
   vec3 R=reflect(-V,N);
   float graze=pow(1.-clamp(dot(N,V),0.,1.),4.);
   float streak=exp(-19.*abs(R.y-.15))*(.61+.39*max(0.,dot(R,lightDir)));
   vec3 sky=mix(lower*vec3(.31,.67,.67),upper,smoothstep(-.2,.23,R.y));
   lit+=sky*(.022+.14*graze+.096*streak);
   lit+=lightRGB*.22*pow(max(0.,dot(lightDir,R)),76.);
   if(rider!=0){
     vec3 toHead=riderPose[3].xyz-wp;
     vec3 up=normalize(riderPose[1].xyz),forward=normalize(riderPose[2].xyz);
     float occlusion,contact;
     if(rider==2){
       vec3 foot=toHead-.041*up-.031*forward;
       occlusion=shadeFrom(foot,.069);
       contact=exp(-116.*dot(foot,foot));
     }else{
       vec3 hip=toHead-.675*up+.073*forward;
       vec3 chest=toHead-.347*up;
       occlusion=max(shadeFrom(toHead,.171),max(shadeFrom(chest,.212),shadeFrom(hip,.219)));
       vec3 footprint=hip-.08*up;
       contact=exp(-14.*dot(footprint,footprint));
     }
     lit*=1.-.56*contact;
     lit*=1.-occlusion*(.19+.44*nl);
   }
 }
 outColor=displayRGB(vec4(lit,alpha));
}`;function to(){let o=document.createElement("canvas"),e=o.getContext("webgl2",{alpha:!1,antialias:!0});if(!e)throw Error("Open Sea requires WebGL 2");let t=e,n=new Map,i=new Map,s=new Map,r={render:{calls:0,triangles:0},memory:{geometries:0,textures:0}};function a(m,g){let x=t.createProgram();for(let[_,S]of[[t.VERTEX_SHADER,m],[t.FRAGMENT_SHADER,g]]){let C=t.createShader(_);t.shaderSource(C,S),t.compileShader(C),t.attachShader(x,C),t.deleteShader(C)}if(t.linkProgram(x),!t.getProgramParameter(x,t.LINK_STATUS)){let _=(t.getAttachedShaders(x)||[]).map(S=>t.getShaderInfoLog(S)).join(" ");throw t.deleteProgram(x),Error("Water shader "+_)}let w={},M=[];for(let _=0;_<t.getProgramParameter(x,t.ACTIVE_UNIFORMS);_++){let{name:S,type:C}=t.getActiveUniform(x,_),E=S.replace("[0]",""),T=t.getUniformLocation(x,S);w[E]=T,M.push({key:E,type:C,address:T})}return{program:x,loc:w,fields:M}}function c(m){let g=m instanceof Je,x=g?m.id+"-"+m.defines.NW:"model",w=n.get(x);if(!w){let M=g?Object.entries(m.defines).map(([C,E])=>"#define "+C+" "+E+`
`).join(""):"",_=g?m.vertexShader:bu,S=g?m.fragmentShader.replace("#include <tonemapping_fragment>","gl_FragColor=displayRGB(gl_FragColor);").replace("#include <colorspace_fragment>",""):wu;w=a(Su+M+_,Mu+M+S),n.set(x,w)}return w}function l(m){let g=t.createVertexArray(),x=[];t.bindVertexArray(g);let w=["position","normal","uv","color","neck","index"];for(let _=0;_<w.length;_++){let S=w[_]==="index",C=S?m.index:m.getAttribute(w[_]);if(!C)continue;let E=S?t.ELEMENT_ARRAY_BUFFER:t.ARRAY_BUFFER,T=t.createBuffer();x.push(T),t.bindBuffer(E,T),t.bufferData(E,C.array,t.STATIC_DRAW),S||(t.enableVertexAttribArray(_),t.vertexAttribPointer(_,C.itemSize,t.FLOAT,!1,0,0))}r.memory.geometries++;function M(){m.removeEventListener("dispose",M);for(let _ of x)t.deleteBuffer(_);t.deleteVertexArray(g),i.delete(m),r.memory.geometries--}return m.addEventListener("dispose",M),{vao:g,release:M}}function h(m){let g=s.get(m);if(g){t.bindTexture(t.TEXTURE_2D,g);return}g=t.createTexture(),s.set(m,g),r.memory.textures++,t.bindTexture(t.TEXTURE_2D,g),t.texImage2D(t.TEXTURE_2D,0,t.SRGB8_ALPHA8,t.RGBA,t.UNSIGNED_BYTE,m.image),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.generateMipmap(t.TEXTURE_2D)}let u,d=new y,f=[],p=[];return t.enable(t.DEPTH_TEST),t.depthFunc(t.LEQUAL),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),{domElement:o,info:r,toneMappingExposure:1,weather(m,g,x,w){u||(u=Qa(t,a),r.memory.textures+=2),u.paint(m,g,x,w)},setSize(m,g){(o.width!==m||o.height!==g)&&(o.width=m,o.height=g),t.viewport(0,0,m,g)},render(m,g){m.updateMatrixWorld(),g.updateMatrixWorld(),t.depthMask(!0),t.clear(t.DEPTH_BUFFER_BIT|t.COLOR_BUFFER_BIT),r.render.calls=r.render.triangles=f.length=p.length=0;let x,w;m.traverseVisible(M=>{M instanceof Lt&&(x=M),M instanceof Dt&&(w=M),M instanceof Ae&&f.push(M),M instanceof xt&&p.push(M)}),f.sort((M,_)=>M.renderOrder-_.renderOrder),d.copy(w.position).normalize();for(let M of[...f,...p]){let _=M.geometry,S=M.material,{program:C,loc:E,fields:T}=c(S);t.useProgram(C);let v=i.get(_);v||(v=l(_),i.set(_,v)),t.bindVertexArray(v.vao),S.transparent?t.enable(t.BLEND):t.disable(t.BLEND),S.side===On?t.disable(t.CULL_FACE):t.enable(t.CULL_FACE),t.depthMask(S.depthWrite),t.uniformMatrix4fv(E.projectionMatrix,!1,g.projectionMatrix.elements),t.uniformMatrix4fv(E.viewMatrix,!1,g.matrixWorldInverse.elements),t.uniform3f(E.cameraPosition,g.position.x,g.position.y,g.position.z),t.uniform1f(E.toneMappingExposure,this.toneMappingExposure);let b=M instanceof xt;if(S instanceof Je){E.upperSky&&t.uniform1i(E.upperSky,1);for(let{key:A,type:R,address:P}of T){let I=S.uniforms[A]?.value;if(I!==void 0)if(R===t.FLOAT)t.uniform1f(P,I);else if(R===t.FLOAT_VEC2)t.uniform2f(P,I.x,I.y);else if(R===t.FLOAT_VEC3)t.uniform3f(P,I.x,I.y,I.z);else if(R===t.FLOAT_VEC4)I instanceof Float32Array?t.uniform4fv(P,I):t.uniform4f(P,I.x,I.y,I.z,I.w);else throw Error("Unknown ocean uniform "+A)}}else{let A=(P,I,L=1)=>t.uniform3f(E[P],I.r*L,I.g*L,I.b*L);t.uniformMatrix4fv(E.modelMatrix,!1,M.matrixWorld.elements);let R=M.userData.neckJoint;if(R){let P=R.rotation,I=R.position;t.uniform3f(E.neckAngle,P.x,P.y,P.z),t.uniform3f(E.neckOffset,I.x,I.y,I.z)}if(t.uniform3f(E.lightDir,d.x,d.y,d.z),A("upper",x.color,x.intensity),A("lower",x.groundColor,x.intensity),A("lightRGB",w.color,w.intensity),A("diffuse",S.color),t.uniform1i(E.textureMode,b?2:S.map?1:0),t.uniform1f(E.alpha,S.opacity),!b&&!S.map){let P=M.parent?.userData.rider;t.uniform1i(E.rider,P?P.name==="frog"?2:1:0),P&&t.uniformMatrix4fv(E.riderPose,!1,P.matrixWorld.elements)}S.map&&h(S.map),S instanceof _t&&(A("specular",S.specular),t.uniform1f(E.gloss,S.shininess))}_.index?(t.drawElements(t.TRIANGLES,_.index.count,_.index.array instanceof Uint32Array?t.UNSIGNED_INT:t.UNSIGNED_SHORT,0),r.render.triangles+=_.index.count/3):t.drawArrays(t.LINES,0,_.attributes.position.count),r.render.calls++}t.bindVertexArray(null)},dispose(){for(let m of i.values())m.release();for(let{program:m}of n.values())t.deleteProgram(m);for(let m of s.values())t.deleteTexture(m);u?.dispose(),s.clear(),n.clear(),r.memory.textures=0,t.isContextLost()||t.getExtension("WEBGL_lose_context")?.loseContext()}}}var es={wind:7,direction:-16,fetch:12,height:1.12,swell:.19,chop:.96,crests:1.45,ripples:.99,whitecaps:0,sun:2.1,azimuth:-13,mist:.23,eco:!1},ze=9.81,ge=2*Math.PI,Nt=ge/360,Ke=(o,e=ge)=>o-e*Math.floor(o/e);function be(o,e,t){let n=Math.max(0,Math.min(1,(t-o)/(e-o)));return n*n*(3-2*n)}function no(o){let e=o.eco?64:96,t=o.wind,n=o.fetch*1e3,i=Math.max(22*Math.cbrt(ze*ze/(t*n)),.855*ze/t),s=i**2/ze,r=ge/s,a=Math.min(.0016*t*Math.sqrt(n/ze),.21*t*t/ze)*o.height,c=o.rollingSea?1-(1-be(6.4,9.55,t))*(1-be(.39,1.1,o.swell))*(1-be(.55,1.13,a)):0,l=o.direction*Nt,h=Math.round(.32*(e-6)),u=29818;function d(){return u=Math.imul(u,1664525)+1013904223>>>0,u/4294967296}let f=()=>2*d()-1,p=Array.from({length:e},(E,T)=>{let v=T<6,b=T-6,A=b<h,R=A?.42*s:5*s,P=A?5*s:ge/.02,I=Math.log(P/R)/(A?h:e-6-h),L=v?ge/(150*.86**T):R*Math.exp(I*((A?b:b-h)+.5+.35*f())),U=Math.sqrt(ze*L*(1+(L/367)**2)),F=Math.max(.56,U/i),O=F<.95?2.61*F**1.3:F<1.6?2.28*F**-1.3:10**(-.4+.8393*Math.exp(-.567*Math.log(F)**2)),X=Ke(.5+T*.6180339887+.25*f(),1),V=l+(v?(28+10*f())*Nt:Math.atanh((2*X-1)*Math.tanh(.999*O*Math.PI))/O),oe=L<s?.07:.09,le=Math.exp(-.5*((Math.sqrt(L/s)-1)/oe)**2),ce=.0081/(2*L**3)*Math.exp(-1.25*(s/L)**2)*3.3**le,ne=v?[.55,1,.8,.5,.3,.18][T]:Math.sqrt(2*ce*L*I);if(c>0&&!v){let et=c*(1-be(2,6,L/s));V=l+(V-l)*(1-.24*et);let tt=Math.exp(-.5*(Math.log(L/(3.08*s))/.43)**2);V+=c*tt*(.33*Math.sin(T*2.15)-.24),ne*=1+c*(1.13*tt+.18*le)}let xe=be(.08,.15,ge/L)*(1-be(1.5,2.4,ge/L));return{k:L,A:ne,angle:V,omega:U,mid:xe,phase:ge*d(),m:.85+.35*d()}});for(let[E,T]of[[p.slice(0,6),o.swell],[p.slice(6),a*(1+.39*c)]]){let v=T/(4*Math.sqrt(E.reduce((b,A)=>b+A.A*A.A/2,0)));for(let b of E)b.A*=v}let m=0,g=0,x=0;for(let E of p){let T=(E.k*E.A)**2*.5,v=be(3,12,E.k/s);m+=T*v*v,g+=T*v*(1-v),x+=T*(1-v)**2}let w=(.003+.00512*t)*o.ripples,M=Math.max(0,(Math.sqrt(Math.max(0,g*g+m*(w-x)))-g)/Math.max(1e-12,m)),_=new Float32Array(e*4),S=new Float32Array(e*4),C=0;return p.forEach((E,T)=>{let v=E.k;E.A*=(1+(M-1)*be(3,12,v/s))*(ge/v<.12?.5:1)*(1+.7*E.mid),ge/v>2.5&&(C+=E.A*v);let b=1+1.8*o.chop*(.3+.7*E.mid);_.set([Math.sin(E.angle),-Math.cos(E.angle),v,E.A],4*T),S.set([E.phase,E.m*(1+.66*c*be(.3,1.3,v/s)*(1-be(5,14,v/s))),b,be(2,8,v/s)],4*T)}),{waves:p,shape:_,motion:S,kp:s,length:r,hs:a,roll:c,q:Math.min(.9*o.chop,.92/Math.max(1e-4,C))}}function io(o){let e=o?200:320,t=o?256:448,n=new Float32Array((e*t+1)*3),i=[];for(let r=0;r<e;r++){let a=.25*96e3**(r/(e-1));for(let c=0;c<t;c++){let l=r*t+c+1,h=r*t+(c+1)%t+1;n.set([a*Math.cos(ge*c/t),0,a*Math.sin(ge*c/t)],3*l),r?i.push(l-t,h,l,h,l-t,h-t):i.push(0,h,l)}}let s=new fe;return s.setAttribute("position",new re(n,3)),s.setIndex(i),s}var lo=`
layout(location=0) out highp vec4 outColor;
#define gl_FragColor outColor
void finishColor(vec3 light){
  gl_FragColor=vec4(max(vec3(0.),light),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float d=fract(52.982*.999996*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor.rgb+=(d-.5)/255.;
}`,co=`
uniform vec4 wave[NW], motion[NW], groups[3], cells[3];
uniform vec2 wind, gustShift;
uniform float peakK, peakLength, Q, sharp;
const float PI=3.14159265;
vec2 across(vec2 d){return vec2(-d.y,d.x);}
uvec2 pcg(uvec2 v){
  v=v*1664525u+1013904223u;
  v.x+=v.y*1664525u; v.y+=v.x*1664525u;
  v^=v>>16u;
  v.x+=v.y*1664525u; v.y+=v.x*1664525u;
  return v^(v>>16u);
}
vec4 hash4(ivec2 i){
  uvec2 a=pcg(uvec2(i)&1023u);
  return vec4(a&65535u,a>>16u)/65535.;
}
vec4 cloud(vec2 p){
  ivec2 c=ivec2(floor(p));
  vec2 u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash4(c),hash4(c+ivec2(1,0)),u.x),
             mix(hash4(c+ivec2(0,1)),hash4(c+ivec2(1)),u.x),u.y);
}
vec4 envelope(vec2 x,int i){
  vec4 n=cloud(x*groups[i].x+groups[i].yz+float(i)*17.46);
  return .08+1.75*smoothstep(.22,.78,n);
}
float gust(vec2 x){
  vec2 p=x/max(30.,2.2*peakLength)+gustShift;
  return .46+1.08*(.68*cloud(p).y+.32*cloud(p*2.+3.4).w);
}
vec2 warp(vec2 x){
  vec2 u=x/(14.+peakLength);
  return x+(1.2+.06*peakLength)*.5*(sin(mat2(.86,-.68,.64,.98)*u)+sin(mat2(-1.33,.79,.69,1.31)*u+1.74));
}
// Log-sum-exp soft minimum of squared Euclidean distances. Return height and world-space slope.
vec3 f1(vec2 x,int i){
  vec4 c=cells[i];
  float a=i==0?.12:i==1?-.21:.30;
  vec2 d=mat2(cos(a),sin(a),-sin(a),cos(a))*wind;
  float stretch=i==0?1.7:i==1?1.5:1.35;
  vec2 p=vec2(dot(d,x),dot(across(d),x)/stretch)/c.x-vec2(c.z,0.);
  ivec2 base=ivec2(floor(p));
  vec2 uv=fract(p);
  vec3 total=vec3(0.);
  for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
    ivec2 tile=ivec2(k,j);
    vec4 h=hash4(base+tile+i*137);
    float t=c.w+6.283185*h.z;
    vec2 r=vec2(tile)+.5+.64*(h.xy-.5)+.095*vec2(cos(t),sin(t))-uv;
    total+=exp(-sharp*dot(r,r))*vec3(1.,-2.*r);
  }
  float h=-log(total.x)/sharp-(.151-.65/sharp);
  vec2 slope=(d*total.y+across(d)*(.38/stretch)*total.z)/(total.x*c.x);
  return c.y*vec3(h,slope);
}
float amp(int i,vec4 w,vec4 e0,vec4 e1,vec4 e2,float gusts){
  vec4 group=w.z<2.5*peakK?e0:w.z<18.*peakK?e1:e2;
  return w.w*group[i&3]*mix(1.,gusts,motion[i].w);
}
float phase(vec2 x,int i,vec4 w,out vec2 grad){
  float t=.11*w.z*dot(x,across(w.xy))+float(i)*2.399;
  grad=w.z*(w.xy+.11*motion[i].y*cos(t)*across(w.xy));
  return w.z*dot(x,w.xy)+motion[i].x+motion[i].y*sin(t);
}
`,Tu=`
${co}
out vec2 rest;
centroid out vec3 world;
void main(){
  rest=cameraPosition.xz+position.xz;
  float spacing=SPACING*length(position.xz)+.02;
  vec2 x=warp(rest);
  vec4 e0=envelope(x,0),e1=envelope(x,1),e2=envelope(x,2);
  float gusts=gust(x);
  vec3 displacement=vec3(0.);
  for(int i=0;i<NW;i++){
    vec4 w=wave[i];
    if(w.z>=2.513274 || w.z*spacing>=1.2)continue;
    vec2 grad;
    float t=phase(x,i,w,grad);
    float A=amp(i,w,e0,e1,e2,gusts)*(1.-smoothstep(.45,1.2,w.z*spacing));
    displacement.xz+=w.xy*(Q*A*cos(t));
    displacement.y+=A*sin(t);
  }
  displacement.y+=f1(x,0).x*(1.-smoothstep(.04,.2,spacing/cells[0].x));
  world=vec3(rest.x,0.,rest.y)+displacement;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,ho=`
uniform vec3 sun, direct, fill, sunlightTau, body;
uniform float mist, day;
const vec3 rayleigh=vec3(.0464,.1085,.2648);
const vec3 ozone=vec3(.022,.06,.003);
float hg(float g,float c){return .07957747*(1.-g*g)*pow(max(.00001,1.+g*g-2.*c*g),-1.5);}
vec3 sky(vec3 d){
  float y=min(1.,sqrt(pow(max(0.,d.y),2.)+.000149)), mu=clamp(dot(d,sun),-1.,1.);
  float m=.05*(.2+.45*mist);
  float mass=1./(y+.50572*pow(6.07995+degrees(asin(y)),-1.6364));
  vec3 layer=(rayleigh+m)*mass+ozone*inversesqrt(.01+y*y);
  vec3 phase=rayleigh*(.0596831*(1.+mu*mu))+m*(.85*hg(.92,mu)+.15*hg(.35,mu));
  vec3 transmit=exp(-sunlightTau*mix(1.,.24,sqrt(y)));
  return fill+22.*day*phase*transmit*(1.-exp(-layer))*mass/layer*exp(-.24*layer*(1.-smoothstep(.06,.32,sun.y)))/(1.+.042*hg(.92,mu));
}
float fresnel(float x){
  float a=1.333;
  float t=sqrt(1.-(1.-x*x)/(a*a));
  vec2 k=(vec2(x,a*x)-vec2(a*t,t))/(vec2(x,a*x)+vec2(a*t,t));
  return .5*dot(k,k);
}
`,Au=`
${lo}
${co}
${ho}
uniform float exposureHint,foam,hs;
in vec2 rest;
centroid in vec3 world;
void main(){
  vec2 x=warp(rest);
  vec2 dx=dFdx(x),dy=dFdy(x);
  float footprint=max(length(dx),length(dy));
  vec4 e0=envelope(x,0),e1=envelope(x,1),e2=envelope(x,2);
  float gusts=gust(x);
  vec2 G=vec2(0.);
  vec3 S=vec3(0.);
  float variance=0.;
  float shortHeight=0.;
  for(int i=0;i<NW;i++){
    vec4 w=wave[i];
    float fp=w.z*max(abs(dot(dx,w.xy)),abs(dot(dy,w.xy)));
    float f=1.-smoothstep(.45,1.35,fp);
    float A=amp(i,w,e0,e1,e2,gusts);
    float ak=A*w.z;
    variance+=.35*ak*ak*(1.-f*f);
    if(f<=0.)continue;
    vec2 grad;
    float t=phase(x,i,w,grad);
    float sn=sin(t),cn=cos(t);
    if(w.z<2.513274){
      G+=f*A*cn*grad;
      S+=f*Q*ak*sn*w.xxy*w.xyy;
    }else{
      float p=motion[i].z;
      float u=max(.00001,.5+.5*sn);
      float a=pow(u,p-1.);
      G+=f*A*sqrt(p)*cn*a*grad;
      shortHeight+=f*A*(2.*u*a-1.)*inversesqrt(p);
    }
  }
  for(int i=0;i<NC;i++){
    float f=1.-smoothstep(.04,.2,footprint/cells[i].x);
    if(f>0.){
      vec3 cell=f1(x,i);
      G+=f*cell.yz;
      if(i!=0)shortHeight+=f*cell.x;
    }
  }
  float J=(1.-S.x)*(1.-S.z)-S.y*S.y;
  vec3 N=normalize(vec3(-G.y*S.y-(1.-S.z)*G.x,J,-S.y*G.x-G.y*(1.-S.x)));
  vec3 V=normalize(cameraPosition-world);
  float nv=max(.0001,dot(N,V)),nl=max(0.,dot(N,sun));
  vec3 R=reflect(-V,N);
  float dark=mix(1.,.45,clamp(-5.*R.y,0.,1.));
  R.y=max(0.,R.y);
  float F=fresnel(nv);
  vec3 col=mix(body,sky(normalize(R))*dark,F);
  vec3 H=normalize(V+sun);
  float a2=.012*.012+2.*variance;
  float nh=clamp(dot(N,H),0.,1.);
  float denom=(1.-nh*nh)+a2*nh*nh;
  float D=a2/(PI*denom*denom);
  float vis=.5/max(.000001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  vec3 spec=direct*D*vis*fresnel(max(0.,dot(V,H)))*nl;
  float s=max(.0000001,max(spec.x,max(spec.y,spec.z))), limit=1.5/exposureHint;
  col+=spec*(limit*(1.-exp(-s/limit))/s);
  float back=pow(max(0.,dot(-V,sun)),4.);
  float crest=smoothstep(0.,max(.08,hs*.5),world.y+shortHeight);
  col+=vec3(.03,.15,.24)*direct*back*crest*(1.-F)*.075*smoothstep(.03,.25,nl);
  float white=foam*(1.-smoothstep(.28,.65,J))*crest;
  col=mix(col,(direct*.3+fill)*.72,clamp(white,0.,1.));
  float dist=length(cameraPosition-world);
  vec2 direction=-V.xz/max(length(V.xz),.0001);
  vec3 horizon=sky(normalize(vec3(direction.x,.012218,direction.y)));
  float fog=1.-exp(-dist*(2.2e-5+1.1e-4*mist));
  float rim=(1.-smoothstep(.00045,.0022,abs(V.y)))*smoothstep(100.,500.,dist);
  finishColor(mix(col,horizon,max(rim,max(fog,smoothstep(17000.,23990.,dist)))));
}`,Bn=(o,e,t)=>new y(o,e,t),so=[.0464,.1085,.2648],ro=[.022,.06,.003],ao=o=>1/(o+.50572*(6.07995+Math.asin(o)/Nt)**-1.6364);function oo(o){let e=Nt*o.sun,t=Nt*o.azimuth,n=Math.max(0,Math.sin(e)),i=n,s=Bn(Math.cos(e)*Math.sin(t),Math.sin(e),-Math.cos(e)*Math.cos(t)),r=.05*(.2+.45*o.mist),a=be(-5,.4,o.sun),c=so.map((p,m)=>(p+r)*ao(n)+ro[m]/Math.sqrt(.01+n*n)),l=new y().fromArray(c.map(p=>22*a*Math.exp(-p))),h=Bn(.0034,.0056,.0135).multiplyScalar(22*(.08+a)),u=(p,m)=>.07957747*(1-p*p)/(1+p*p-2*m*p)**1.5,d=p=>{let m=Math.min(1,Math.hypot(p.y,.0122)),g=p.dot(s),x=ao(m);return new y().fromArray(so.map((w,M)=>{let _=(w+r)*x+ro[M]/Math.sqrt(.01+m*m),S=w*.0596831*(1+g*g)+r*(.85*u(.92,g)+.15*u(.35,g));return 22*a*S*Math.exp(-c[M]*(1-.76*Math.sqrt(m)))*(1-Math.exp(-_))*x/_*Math.exp(-.24*_*(1-be(.06,.32,i)))/(1+.042*u(.92,g))})).add(h)},f=d(Bn(0,1,0)).multiplyScalar(Math.PI).addScaledVector(l,n).multiply(Bn(.006,.014,.036)).divideScalar(Math.PI);return{sun:s,direct:l,fill:h,sunlightTau:new y().fromArray(c),body:f,mist:o.mist,day:a,sky:d}}var Qi=class{object=new Ue;settings;sea;sky;spec;light;elapsed=0;exposure=1;u={};constructor(e={}){this.settings={...es,...e},this.light=oo(this.settings),this.spec=no(this.settings);let t=(n,i)=>new Je({uniforms:this.u,glslVersion:gr,vertexShader:n,fragmentShader:i});this.sea=new Ae(io(this.settings.eco),t(Tu,Au)),this.sky=new Ae(new sn(2,2),t(`
      out vec3 dir;
      void main(){
        dir=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`,`
      ${lo}
      ${ho}
      in vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        vec3 c=sky(d.y<.012218?normalize(vec3(d.x,.012218,d.z)):d);
        float disk=1.-smoothstep(.0041,.0052,length(d-sun));
        finishColor(c+direct*(disk*180.+1.9*exp(-65.*length(d-sun))));
      }`)),this.sky.material.depthWrite=!1,this.sky.renderOrder=1,this.sea.frustumCulled=this.sky.frustumCulled=!1,this.object.add(this.sea,this.sky),this.refresh()}refresh(){let e=this.settings,t=this.spec,n=t.length,{sky:i,...s}=this.light,r={...s,peakK:t.kp,peakLength:n,Q:t.q,rolling:t.roll,sharp:5+25*Math.min(1,e.chop/1.4),wind:new B(Math.sin(e.direction*Nt),-Math.cos(e.direction*Nt)),wave:t.shape,motion:t.motion,groups:new Float32Array(12),cells:new Float32Array(12),gustShift:new B,hs:t.hs,foam:e.whitecaps,exposureHint:this.exposure};for(let[a,c]of Object.entries(r))this.u[a]={value:c};this.sea.material.defines={NW:t.waves.length,NC:e.eco?2:3,SPACING:e.eco?"0.058":"0.036"},this.sync()}sync(){let e=this.settings,t=this.spec,n=this.elapsed,i=t.length,s=this.u.wind.value;for(let a=0;a<3;a++){let c=[2.6*i,.55*i,Math.max(.07*i,.3)][a],l=.5*Math.sqrt(ze*c/ge)*n/c,h=Math.max(.25,[.3,.115,.042][a]*i),u=e.crests*Math.max(.15,e.chop)*h*[.17,.14,.1][a]*Math.sqrt(e.height),d=Math.min(u,[.75*t.hs,.5*t.hs,1/0][a]);this.u.groups.value.set([1/c,Ke(-s.x*l,1024),Ke(-s.y*l,1024),0],4*a);let f=d*(1-t.roll*[.95,.85,.58][a]);this.u.cells.value.set([h,f,Ke(Math.sqrt(ze*h/ge)*n/h,1024),Ke(.22*Math.sqrt(ge*ze/h)*n)],4*a)}let r=-n*e.wind/Math.max(30,2.2*i);this.u.gustShift.value.set(Ke(s.x*r,1024),Ke(s.y*r,1024))}setSettings(e){let t=this.settings.eco;Object.assign(this.settings,e);let n=this.settings;n.wind=Math.max(.5,n.wind),n.fetch=Math.max(.1,n.fetch),n.height=Math.max(0,n.height),t!==n.eco&&(this.sea.geometry.dispose(),this.sea.geometry=io(n.eco),this.sea.material.needsUpdate=!0),Object.keys(e).some(i=>!["mist","sun","azimuth","whitecaps","crests"].includes(i))&&(this.spec=no(n),this.spec.waves.forEach((i,s)=>this.spec.motion[s*4]=i.phase=Ke(i.phase-i.omega*this.elapsed))),this.light=oo(n),this.refresh()}update(e,t){this.elapsed+=e;let n=this.spec;for(let i=0;i<n.waves.length;i++){let s=n.waves[i];s.phase=Ke(s.phase-s.omega*e),n.motion[4*i]=s.phase}this.sync()}exposureFor(e){e.updateMatrixWorld();let{sky:t,body:n}=this.light,i=0;for(let s=0;s<5;s++)for(let r=0;r<7;r++){let a=Bn((r-3)/3.5,(s-2)/2.5,.5).applyMatrix4(e.projectionMatrixInverse).transformDirection(e.matrixWorld),c=a.y<0;a.y=Math.abs(a.y);let l=a.y,h=t(a);if(c){let d=Math.sqrt(1-(1-l*l)/1.776889),f=.5*(((l-1.333*d)/(l+1.333*d))**2+((1.333*l-d)/(1.333*l+d))**2);h.lerp(n,1-f)}i+=Math.log(Math.max(1e-6,.2126*h.x+.7152*h.y+.0722*h.z))}return .036/Math.exp(i/35)}setExposureHint(e){this.u.exposureHint.value=this.exposure=Math.max(1e-4,e)}dispose(){for(let e of[this.sky,this.sea])e.removeFromParent(),e.geometry.dispose(),e.material.dispose()}};var Eu=`
uniform vec4 blend;
uniform float waterTime, gold;
// native/photo/waves.mjs: asymmetric narrow lip on a broad shoulder.
// For deep water, restrain the effect to the wind band. The second
// component is the phase derivative used by the normal calculation.
vec2 profile(float sn,float cn,float k){
  float gain=blend.x*smoothstep(.35,1.8,k/peakK);
  float c=.5+.5*sn,c2=c*c,c5=c2*c2*c;
  float skew=.24;
  float lip=1.8*c2+.34*c*c5-.7516992-skew*c*cn*cn*cn;
  float slope=(1.8*c+1.02*c5)*cn+skew*cn*cn*(3.*c*sn-.5*cn*cn);
  return mix(vec2(sn,cn),vec2(lip,slope),gain);
}`,Ru=`
float population(float mean,float q){
  if(mean>7.)return 1.+(q-.5)*sqrt(12./mean);
  float p=exp(-mean),sum=p;
  for(int j=1;j<=16;j++){
    if(q<=sum)return float(j-1)/mean;
    p*=mean/float(j);
    sum+=p;
  }
  return 16./mean;
}
float flakes(vec2 pos,float footprint,float density){
  float level=log2(max(.005,footprint))+1.2;
  float total=0.;
  for(int i=0;i<2;i++){
    float width=exp2(floor(level)+float(i));
    float mean=max(.001,density*width*width);
    ivec2 tile=ivec2(floor(pos/width));
    float t=waterTime*3.+hash4(tile).x*64.;
    ivec2 code=tile+ivec2(11,7)*int(floor(t));
    float a=population(mean,hash4(code).w);
    float b=population(mean,hash4(code+ivec2(11,7)).w);
    total+=abs(1.-float(i)-fract(level))*min(14.,mix(a,b,smoothstep(0.,1.,fract(t))));
  }
  return total;
}`,Cu=`
  if(blend.z>0.){
    vec3 wall=normalize(vec3(-broad.x,1.,-broad.y));
    float face=dot(wall,sun);
    float shoulder=smoothstep(.015,1.27,world.y/max(.12,hs*.35));
    float lee=smoothstep(-.18,.49,dot(wall.xz,wind));
    float shelter=1.-smoothstep(.045,.79,face);
    float core=(.35+.36*lee+.29*shelter)*(1.-shoulder);
    float crush=smoothstep(.02,.33,1.-J);
    float thin=max(crush,shoulder*(.68+.32*lee));
    float head=max(0.,.45*hs-world.y);
    float chord=.14+min(3.6,(head+.53*(1.-thin))/max(.24,.81*sun.y+.19*abs(face)))*(1.-.71*crush);
    vec3 beam=direct*exp(-vec3(.85,.28,.14)*chord);
    float low=1.-smoothstep(.05,.36,sun.y);
    vec3 scatter=mix(vec3(.015,.115,.15),vec3(.009,.015,.013),low);
    col*=1.-blend.z*(.22*core+.105*shelter)*(.3+.7*low)*smoothstep(.012,.22,V.y);
    col+=blend.z*(1.-F)*beam*thin*(.12+back)*scatter*(.42+.58*crush);
    col+=blend.z*low*(1.-F)*(1.-gold*.8)*vec3(.013,.015,.029)*(.37+.77*wall.y*nv+.49*dot(wall.xz,sun.xz))*day;
    // Wind tears the white edge into short streaks on the rising shoulder.
    if(foam>0. && thin>.01){
      vec2 uv=vec2(dot(wind,x),dot(across(wind),x));
      uv-=waterTime*vec2(.82,.09);
      vec4 wash=cloud(uv*vec2(4.,1.4)+cloud(uv*2.).xy*.78);
      float froth=.62*wash.x+.38*cloud(uv*vec2(17.,8.)+wash.zw).y;
      float air=smoothstep(.18,.75,thin)*smoothstep(.28,.92,shoulder)*smoothstep(.022,.31,1.-J);
      white=foam*air*mix(.086,smoothstep(.76-.27*air,.99-.27*air,froth),1.-smoothstep(.02,.12,footprint));
    }
  }`;function Ar(o,e,t){if(o.split(e).length!==2)throw Error("Ocean shader changed at "+e);return o.replace(e,()=>t)}var ts=class extends Qi{blend=new pe;gold={value:0};time={value:0};constructor(e={}){super(e);let n=this.object.children.find(a=>a.renderOrder===0).material;n.uniforms.blend={value:this.blend},n.uniforms.gold=this.gold,n.uniforms.waterTime=this.time;let i=a=>Ar(a,"void main(){",Eu+`
void main(){`);n.vertexShader=Ar(i(n.vertexShader),"A*sin(t);","A*profile(sin(t),cos(t),w.z).x;");let s=i(n.fragmentShader),r=(a,c)=>{s=Ar(s,a,c)};r("void main(){",Ru+`
void main(){`),r("float shortHeight=0.;",`float shortHeight=0.;
    vec2 broad=vec2(0.);
    float slick=smoothstep(.3,.7,cloud(x*vec2(.054,.137)+waterTime*vec2(-.041,.013)).r);
    float mid=mix(.72,1.13,slick);
    float fine=mix(.53,1.38,slick);`),r("float ak=A*w.z;",`float gain=mix(1.,mix(mid,fine,smoothstep(7.,32.,w.z)),blend.y*smoothstep(1.9,6.,w.z));
    A*=gain;
    float ak=A*w.z;`),r("G+=f*A*cn*grad;",`vec2 longSlope=f*A*profile(sn,cn,w.z).y*grad;
      G+=longSlope;
      broad+=longSlope;`),r("G+=f*cell.yz;",`G+=f*cell.yz;
      if(i==0)broad+=f*cell.yz;`),r("float J=(1.-S.x)",`// Cross-ripples ride the sloping surface. Filter by their own
    // footprint before the reflected ray is constructed.
    if(blend.y>0.){
      vec2 uv=x-.21*broad;
      vec2 dir=across(wind);
      vec2 k0=wind*36.+dir*15., k1=wind*31.-dir*21.;
      vec2 filt=1.-smoothstep(.3,1.28,max(abs(vec2(dot(k0,dx),dot(k1,dx))),abs(vec2(dot(k0,dy),dot(k1,dy)))));
      vec2 ripple=filt*cos(vec2(dot(k0,uv)-19.*waterTime,dot(k1,uv)-18.1*waterTime)+4.*e2.xy);
      G+=blend.y*.00049*(k0*ripple.x+k1*ripple.y)*(.41+.73*slick);
      variance+=blend.y*.0005*(2.-dot(filt,filt));
    }
    if(blend.y>0.){
      // A slant ray still resolves structure along the horizon. Smooth
      // the grazing normal and keep some transverse variation.
      float farBand=smoothstep(.18,2.4,footprint);
      vec2 broadWind=cloud(.146*x+gustShift*2.).xy-.5;
      float limit=inversesqrt(1.+.08*footprint*footprint);
      G+=blend.y*farBand*(.066*limit*broadWind-.48*G);
    }
    if(gold>0.){
      // Broader coherent wind facets, sheltered capillaries. Warp
      // their coordinates by the longer slope to avoid fixed stripes.
      vec2 waterUV=x-.37*broad;
      vec2 q=vec2(dot(wind,waterUV),dot(across(wind),waterUV));
      float a=1.-smoothstep(.012,.092,footprint);
      vec2 tips=cloud(vec2(8.,3.8)*q-waterTime*vec2(4.,.27)+.48*e2.xz).rg-.5;
      float lee=smoothstep(-.16,.33,dot(broad,wind));
      G=mix(G,broad,(.24+.14*lee)*a)+a*(wind*tips.x+.44*across(wind)*tips.y)*.105;
    }
    float J=(1.-S.x)`),r("float dark=mix",`// native/photo/optics.mjs: integrate the solar cone at grazing angles.
    float windVar=min(1.,.72+dot(broad,broad))*(.0014+.0024*slick);
    float cone=sqrt(.000144+2.*variance+windVar);
    float hor=R.y+.052*min(world.y,0.);
    float visible=smoothstep(-.105-1.31*cone,.13+1.31*cone,hor);
    float dark=mix`),r("vec3 col=mix(body,sky(normalize(R))*dark,F);",`float blendLight=blend.z*smoothstep(.002,.055,V.y);
    float grazing=1.-smoothstep(.12,.40,nv);
    float fCos=min(1.,sqrt(nv*nv+grazing*(.004*smoothstep(.025,.16,footprint)+.38*cone*cone)));
    float roughF=.02+(fresnel(fCos)-.02)*(1.-.54*sqrt(cone)/.98);
    vec3 incoming=sky(normalize(R));
    vec3 col=mix(body,incoming*dark,F);
    vec3 neighbour=body*(1.-.22*smoothstep(0.,.35,-hor));
    // Open ocean has no reflected props. Retain the warm sky bounce
    // of an opposite face, attenuated with the descent of the ray.
    vec3 adjacent=mix(neighbour+incoming*dark*.43,incoming,visible);
    col=mix(col,mix(body,adjacent,roughF),blendLight);
    if(gold>0.){
      float dusk=1.-smoothstep(.06,.3,sun.y);
      // A neighbouring wave on the dark side picks up reflected
      // skylight. Keep a narrow, bright solar footprint over it.
      float flash=exp(-78.*pow(length(R-sun),2.));
      float rim=exp(-11.*abs(hor));
      float grazingLight=smoothstep(.04,.3,V.y);
      float lightSide=smoothstep(-.24,.43,dot(N,sun));
      vec3 bounce=vec3(.01,.012,.026)*(.39+.61*lightSide);
      bounce+=vec3(.012,.012,.023)*pow(1.-lightSide,2.)*smoothstep(.3,.72,nv);
      bounce+=vec3(.065,.037,.03)*exp(-9.*abs(hor-.26))*(.2+.8*lightSide);
      float tip=exp(-15.*abs(hor-.17))*smoothstep(-.38,.33,dot(wind,N.xz));
      col=mix(col,col*vec3(1.,.72,.61)*(.74+.34*flash+.39*rim)+bounce+
        direct*vec3(.102,.07,.04)*tip*(.25+.75*flash),dusk*day*grazingLight);
    }`),r("float a2=.012*.012+2.*variance;",`vec3 nx=dFdx(N),ny=dFdy(N);
    float geoVar=min(.25*(dot(nx,nx)+dot(ny,ny)),.18);
    float a2=.012*.012+2.*variance+blend.y*(.55*geoVar+windVar*.84);`),r("float s=max(.0000001",`if(blend.w>0. && nl>0. && dot(spec,vec3(1.))>.02){
      float density=2e4*D*nh*6.8e-5/(4.*max(dot(V,H),.05));
      float m=flakes(rest,footprint,density);
      spec*=mix(1.,m,blend.w*smoothstep(3.,16.,length(world-cameraPosition))*(1.-smoothstep(.1,.45,footprint)));
    }
    spec*=1.+gold*1.7*exp(-.02*length(world-cameraPosition));
    spec*=mix(1.,(1.-.24*day*smoothstep(.018,.11,cone))*smoothstep(-.043,.064,dot(N,V)),blend.y);
    float s=max(.0000001`),r("col=mix(col,(direct*.3+fill)",Cu+`
  col=mix(col,(direct*.3+fill)`),n.fragmentShader=s,this.mode(5)}mode(e){let t=[[0,0,0,0],[1,0,0,0],[0,1,0,.8],[.9,0,1,0],[.88,.84,.67,.54],[.68,.78,.62,.48]];this.gold.value=e===5?1:0,this.blend.fromArray(t[e]??t[5])}update(e,t){this.time.value+=e,super.update(e,t)}};var on={azimuth:-13.8,chop:1.06,crests:.77,direction:-24,ev:-.08,fetch:15,frame:1306,height:1.39,p0:1.179,p1:22.147,p2:2.55,p3:30.084,p4:.29,p5:1.811,p6:.39,p7:1.203,p8:.586,p9:.253,p10:2.81,p11:1.662,p12:51.062,p13:1.71,p14:.044,p15:.008,p16:.637,p17:.801,p18:1.42,p19:1.417,p20:1.132,p21:.31,p22:.64,p23:.116,p24:1.137,p25:1.05,p26:.062,p27:.066,p28:2.563,p29:.678,p30:.575,p31:.41,p32:.966,p33:.331,p34:.167,p35:.566,p36:.67,p37:.8,p38:.595,p39:.404,p40:.988,p41:.92,p42:99.707,p43:4.012,p44:.248,p45:-.132,p46:.05,p47:1.224,p48:.92,p49:.026,p50:.063,p51:.077,p52:.26,p53:.376,p54:.081,p55:.805,p56:.1,p57:.0323,p58:.795,p59:.392,p60:.16,p61:2.63,p62:.548,p63:.04,p64:1.006,p65:1.016,p66:1.013,p67:.94,p68:.268,p69:.31,p70:.82,p71:.927,p72:1.204,p73:-.006,p74:.286,p75:.154,p76:.002,p77:.082,p78:.237,p79:.495,p80:.84,p81:.231,p82:1.5,p83:.76,p84:3.46,p85:.326,p86:.4,p87:.592,p88:.587,p89:.82,p90:.16,p91:.743,ripples:1.16,swell:.35,wind:6.2};var uo=`// Gradient noise with analytic horizontal slopes from the same potential.
vec3 corner(ivec3 cell,vec3 p){
  uvec3 q=uvec3(cell)*uvec3(1597334677u,3812015801u,2798796415u);
  uint n=q.x^q.y^q.z;
  n=(n^(n>>16u))*2246822519u;
  n=(n^(n>>13u))*3266489917u;
  n^=n>>16u;
  vec3 g=normalize(vec3(uvec3(n,n>>8u,n>>16u)&255u)-127.5);
  return vec3(dot(g,p),g.xy);
}
vec3 plane(ivec3 c,vec3 f,vec2 a,vec2 da){
  vec3 x=corner(c,f),y=corner(c+ivec3(1,0,0),f-vec3(1.,0.,0.));
  vec3 z=corner(c+ivec3(0,1,0),f-vec3(0.,1.,0.)),w=corner(c+ivec3(1,1,0),f-vec3(1.,1.,0.));
  vec3 lo=mix(x,y,a.x),hi=mix(z,w,a.x);
  return mix(lo,hi,a.y)+vec3(0.,da*vec2(mix(y.x-x.x,w.x-z.x,a.y),hi.x-lo.x));
}
vec3 field(vec3 p){
  vec3 f=fract(p),a=f*f*f*(f*(6.*f-15.)+10.);
  vec2 da=30.*f.xy*f.xy*(f.xy-1.)*(f.xy-1.);
  ivec3 cell=ivec3(floor(p));
  return mix(plane(cell,f,a.xy,da),plane(cell+ivec3(0,0,1),f-vec3(0.,0.,1.),a.xy,da),a.z);
}
`;var Iu=`
// In open water the reflected ray sees a broad horizon band, then the
// darker vault. Below the tangent it sees an out-of-focus facing wave.
// Evaluate the broad and narrow lobes separately so direct glints need
// not be as wide or as saturated as the surrounding afterglow.
float lowSun=study*(1.-smoothstep(.064,.245,sun.y))*day;
float dusk=lowSun*smoothstep(.018,.19,V.y);
vec2 az=normalize(sun.xz);
vec2 along=normalize(R.xz+1.e-6);
float angle=dot(along-az,along-az);
float windLight=exp(-angle*palette[0].x);
float nearSun=exp(-angle*palette[0].y);
float h=hor-sun.y;
float band=exp(-palette[0].z*abs(h-.024));
float fringe=exp(-palette[0].w*abs(h));
float canopy=smoothstep(.02,.84,hor);
float side=smoothstep(-.30,.30,dot(N,sun));
float cool=pow(max(0.,1.-side),2.);
float orient=dot(broad,wind);

vec3 reflected=mix(vec3(.051,.052,.082),vec3(.092,.132,.224),canopy);
vec3 pad=vec3(.009,.011,.019)*palette[1].x*(.32+.34*cool+.53*canopy);
reflected+=vec3(.46,.20,.14)*palette[1].y*band*(.24+.76*windLight);
reflected+=vec3(1.,.29,.061)*palette[1].z*.78*fringe*nearSun;
vec3 medium=pad+(reflected*min(.66,roughF)+body)*(.56+.44*visible);
float glancing=exp(-abs(hor-.20)*6.);
float violet=exp(-abs(hor-.48)*7.);
medium+=palette[1].w*(vec3(.07,.033,.019)*glancing*(.31+.69*windLight)+
  vec3(.022,.023,.047)*violet);
medium+=vec3(.11,.047,.015)*pow(max(nearSun,0.),.48)*glancing;
medium+=vec3(.007,.009,.017)*smoothstep(-.12,.28,orient)*palette[2].x;
// More amber along the azimuth of the disk. Use view and sun, never
// screen position. The opposite sky remains visible on turned faces.
vec2 bearing=normalize(-V.xz+1.e-6)-az;
float forwardGlow=exp(-19.*dot(bearing,bearing));
float oblique=1.-smoothstep(.10,.74,V.y);

float shiftColor=seaShape[5].x*forwardGlow*(.72+.48*oblique);
medium*=1.-shiftColor*vec3(.11,.40,.73);
medium+=vec3(.052,.009,.001)*seaShape[5].y*forwardGlow*glancing;
float elevation=max(shelterReach.x,shelterReach.y);
float sunlit=smoothstep(-.18,.19,sun.y-elevation);
float sunSlope=smoothstep(-.19,.25,orient);
float swellShadow=1.-seaShape[7].x*(1.-sunlit);
float relief=seaShape[7].z*clamp(world.y/max(.1,hs),-.66,.66);
float facet=seaShape[7].y*(sunSlope-.47);
medium*=clamp(.65+.38*swellShadow+relief+facet,.32,1.56);
float skyward=smoothstep(.05,.56,hor);
medium*=1.-vec3(.09,.06,.21)*(1.-skyward)*seaShape[9].x;
float envelope=smoothstep(-.29,.29,orient);
medium+=vec3(.012,.009,.007)*seaShape[9].y*envelope;
// Indirect path across the opposite face. As the face turns away,
// reflection cools and gives way to deep water in the lee of a ridge.
float roll=smoothstep(-.08,.40,dot(wind,broad));
medium*=1.-seaShape[11].z*(1.-forwardGlow)*(.26+.5*cool)*vec3(.78,.28,.21);
medium+=vec3(.026,.023,.023)*seaShape[11].w*(roll-.28);
`,Lu=`
// Keep the rough sky response and the disk separate. The narrow lobe
// is normalised by the filtered slope variance before tone mapping.
float alignment=max(0.,dot(H,N));
float delta=max(0.,1.-alignment*alignment);
float slopePixel=sqrt(geoVar);
float aGold=clamp(sqrt(a2)*palette[2].y,.012,.23);
// The same reflected sun occupies several adjacent microfacets.
// Project its width onto the local slope distribution and integrate
// the central disk and broader forward scatter separately.
float aperture=seaShape[10].y+min(.039,.25*slopePixel);
float coneWidth=aperture*aperture;
float coreGlint=exp(-delta/coneWidth)*(.0025/coneWidth);
float sunFilm=exp(-delta/(coneWidth*9.));
float edgeFacing=dot(N,sun);
float beamMask=smoothstep(.03,.18,edgeFacing)*smoothstep(.06,.19,nv);
float density=exp(-delta/(aGold*aGold))/(.007+aGold*aGold);
float visibility=smoothstep(-.015,.15,dot(N,V))*smoothstep(-.035,.16,dot(N,sun));
float shallow=smoothstep(.025,.25,footprint)*(1.-smoothstep(.38,1.45,footprint));
// A sun glitter footprint covers more facets with range. Their sum
// converges towards average radiance as the solid angle gets smaller.
float scale=max(.009,min(length(dx),length(dy)));
float scatterGain=1.;
if(nearSun>.004&&visibility>.01&&delta<.075){
  float facets=flakes(x,scale,(.13+.74*visibility)/(scale*scale));
  scatterGain=mix(1.,facets,seaShape[8].w*(.31+.69*shallow));
}
vec3 tint=vec3(1.,.175,.012);
vec3 reflectedSun=tint*palette[2].z*density*.072*visibility*nearSun;
float crestLight=pow(max(0.,1.-nv),palette[2].w);
float ridgeWidth=seaShape[3].w;
// Pixel-integrated reflection of a narrow sky ribbon. The same
// projection gives an orange shoulder on either side of the hot core.
float footprintH=min(.25,.36*length(vec2(dFdx(h),dFdy(h))));
float edge=palette[3].x*sqrt(h*h+footprintH*footprintH*seaShape[4].y);
float lip=smoothstep(-.19,.25,orient+.34*(1.-J));
float rimField=exp(-edge)*(1.-ridgeWidth+ridgeWidth*lip);
rimField*=mix(1.,.25+1.6*pow(max(0.,1.-skyward),2.)*sunlit,seaShape[9].z);
float warmSky=exp(-5.3*abs(h-.13))*windLight;
reflectedSun+=vec3(.113,.029,.006)*seaShape[4].z*warmSky*(.13+.87*lip);
reflectedSun+=vec3(.016,.006,.003)*seaShape[4].w*(.27+windLight)*smoothstep(-.15,.22,orient);
reflectedSun+=vec3(1.,.25,.04)*seaShape[9].w*.4*ridgeWidth*sunlit*smoothstep(-.14,.42,orient)*exp(-9.*abs(h-.023))*windLight;
reflectedSun+=tint*palette[3].y*crestLight*rimField*windLight;
reflectedSun+=spec*vec3(1.,.53,.24)*palette[3].z;
float hot=seaShape[5].z*forwardGlow*(.43+.97*oblique);
reflectedSun*=1.+hot*vec3(1.,.8,.51);
reflectedSun*=mix(vec3(1.),vec3(1.,.77,.44),seaShape[5].w);
float focus=smoothstep(.44,.94,forwardGlow);
float gleam=focus*(.17+.83*oblique);
reflectedSun*=1.-seaShape[10].x*(1.-focus)*oblique;
vec2 sparkUV=vec2(dot(rest,wind),dot(rest,across(wind)));
sparkUV=vec2(4.2,3.16)*(sparkUV-waterTime*vec2(.73,.09));
float shred=mix(1.,smoothstep(.25,.65,cloud(sparkUV+.23*e2.yz).z),seaShape[10].z);
float cut=1.+seaShape[11].x*focus;
reflectedSun*=mix(1.,shred*cut,oblique);
vec3 edgeSun=vec3(1.,.21,.016)*(sunFilm*seaShape[10].w+.27*rimField);
vec3 diskSun=vec3(1.,.29,.061)*coreGlint*(1.+seaShape[11].y*oblique)*6.;
reflectedSun+=beamMask*gleam*(edgeSun+diskSun)*shred;
// Expose the hot centre of the solar path at grazing angles, with
// a slow rolloff. Suppress weak highlights in neighbouring troughs.
float hotCore=exp(-seaShape[6].z*dot(bearing,bearing))*(1.-smoothstep(.12,.59,V.y));
float glints=smoothstep(.22,2.2,reflectedSun.x);
reflectedSun*=1.+seaShape[6].w*hotCore*glints;
reflectedSun/=1.+max(0.,reflectedSun.r)*palette[3].w;
// Restrict the brightest flashes to the exposed fragments of a
// curling lip. A cooler and smoother band separates crest and shadow.
float pinched=smoothstep(-.17,.23,dot(wind,tail)+.24*(1.-J));
float edgeFalloff=exp(-mix(15.,43.,seaShape[15].z)*abs(h-.012));
float polished=edgeFalloff*(.11+.89*pinched)*sunlit;
reflectedSun+=seaShape[15].x*vec3(.86,.179,.012)*polished*mix(.7,1.,windLight);
reflectedSun*=1.+seaShape[15].y*(pinched-.5)*(1.-focus);
reflectedSun*=1.+seaShape[15].w*(glints-.35);
// A cone touching the slant of the longer crest can still catch a
// broken ribbon of sun when the ripple normal points above the disk.
vec3 facetN=normalize(vec3(-broad.x,1.,-broad.y));
float macro=dot(reflect(-V,facetN),vec3(0.,1.,0.));
float tangentLight=exp(-abs(macro-sun.y)*9.);
float raised=mix(.55,1.3,smoothstep(-.28,.29,world.y/max(.1,hs)));
float slantGlow=exp(-abs(h-.007)*11.)*raised;
float flash=tangentLight*slantGlow*sunlit;
reflectedSun*=mix(1.,.32+2.4*tangentLight*raised,seaShape[16].x*(1.-focus));
reflectedSun+=seaShape[16].y*vec3(1.,.19,.01)*flash*(.5+.64*pinched);
reflectedSun*=mix(vec3(1.),vec3(1.11,.88,.71),seaShape[16].z);
reflectedSun*=1.+seaShape[16].w*(forwardGlow-.18)*(1.-.94*oblique);
// A secondary reflection on the intermediate (gravity wave) normal.
vec2 averaged=broad+seaShape[17].w*(G-broad);
vec3 avgN=normalize(vec3(-averaged.x,1.,-averaged.y));
float tangent=reflect(-V,avgN).y-sun.y;
float arc=exp(-mix(16.,65.,seaShape[18].x)*abs(tangent));
float sideGlow=smoothstep(.04,.31,length(bearing));
float ribbon=exp(-abs(h)*7.);
float fragments=pow(ribbon,1.8)*sunlit*1.52;
float projected=smoothstep(.19,.42,V.y);
float breakup=.023+1.54*smoothstep(.31,.67,cloud(sparkUV*.72+.41*e1.yz).y);
fragments*=projected*breakup;
float lipGlow=arc*fragments*raised;
float accent=lipGlow*mix(.8,1.,sideGlow);
reflectedSun+=vec3(1.,.135,.006)*seaShape[17].x*accent;
reflectedSun*=mix(1.,.21+1.67*tangentLight,seaShape[17].y*sideGlow);
medium*=1.-seaShape[18].y*sideGlow*vec3(.11,.12,.19);
medium*=1.+seaShape[18].z*(raised-.87);
col=mix(col,medium,dusk);
reflectedSun*=1.+seaShape[18].w*glints*(1.-focus);
reflectedSun*=scatterGain*swellShadow*(1.+seaShape[7].w*.34*sunSlope);
col+=mix(spec*(limit*(1.-exp(-s/limit))/s),reflectedSun,dusk);
`;function te(o,e,t){if(o.split(e).length!==2)throw new Error("Review shader anchor: "+e);return o.replace(e,()=>t)}function fo(o){let e=`uniform vec4 seaShape[19];uniform float study;
`+o;return e=te(e,"vec2 p=vec2(dot(d,x)",`
    float sizeFactor=i==0?seaShape[12].x:seaShape[12].y;
    float resolution=mix(1.,i==0?seaShape[12].z:seaShape[12].w,study);
    float precisionK=sharp*resolution;
    stretch*=mix(1.,sizeFactor,study);
    vec2 p=vec2(dot(d,x)`),e=te(e,"exp(-sharp*dot(r,r))","exp(-precisionK*dot(r,r))"),e=te(e,"/sharp-(.151-.65/sharp)","/precisionK-(.151-.65/precisionK)"),e=te(e,"(.38/stretch)","(mix(.38,i==0?seaShape[13].x:seaShape[13].y,study)/stretch)"),e=te(e,"ivec2 base=ivec2(floor(p));",`
    // Bend each cell by a periodic flow around its own moving seed group.
    // 1024 cells must be an exact number of turns at the wrap boundary.
    vec2 k0=vec2(2.14143718,3.54656);
    vec2 k1=vec2(-3.17227,1.41126);
    k0=round(k0*162.97466)*.00613592315;
    k1=round(k1*162.97466)*.00613592315;
    vec2 t=vec2(dot(p,k0)+c.w,dot(p,k1)-c.w);
    vec2 gain=study*seaShape[0].x*vec2(.107,.057);
    p+=sin(t)*gain;
    mat2 jac=mat2(1.)+outerProduct(vec2(gain.x*cos(t.x),0.),k0)+outerProduct(vec2(0.,gain.y*cos(t.y)),k1);
    ivec2 base=ivec2(floor(p));`),e=te(e,"vec2 slope=(d*",`total.yz=total.yz*jac;
    vec2 slope=(d*`),e=te(e,"return c.y*vec3(h,slope);",`
    float ramp=seaShape[0].y*study*(i==0?seaShape[13].z:seaShape[13].w);
    float gainF=i==0?seaShape[0].z:i==1?seaShape[0].w:seaShape[1].x;
    return c.y*mix(1.,gainF,study)*vec3(h+ramp*(h*h-.013),slope*(1.+2.*ramp*h));`),e}function Du(o){return o=te(o,"void main(){",uo+`
void main(){`),o=te(o,"centroid in vec3 world;","centroid in vec3 world;centroid in vec2 shelterReach;"),o=te(o,"float fp=w.z*max",`
    float shortness=study*smoothstep(2.52,10.,w.z);
    vec2 crossAxis=across(wind);
    float sideK=dot(w.xy,crossAxis);
    w.xy-=shortness*seaShape[1].y*sideK*crossAxis;
    float fp=w.z*max`),o=te(o,"float A=amp(i,w,e0,e1,e2,gusts);",`
    float A=amp(i,w,e0,e1,e2,gusts)*mix(1.,seaShape[1].z,shortness);`),o=te(o,"float t=phase(x,i,w,grad);",`
    float t=phase(x,i,w,grad);
    // Short waves meet the inclined face of a longer, travelling swell.
    // A slope-limited phase offset turns the fine ridges with it.
    t+=shortness*seaShape[1].w*min(w.z,42.)*dot(w.xy,broad);`),o=te(o,"float J=(1.-S.x)",`
    vec2 tail=G-broad;
    float shelter=smoothstep(-.16,.22,dot(broad,wind));
    float lean=mix(seaShape[2].x,seaShape[2].y,shelter);
    G=mix(G,broad+lean*tail,study);
    if(study>0.){
      // Two capillary slope fields live in wind space. Distort the
      // texture coordinates using the swell and incident ripple slopes.
      // No random brightness, both fields only tilt the reflecting surface.
      vec2 right=across(wind);
      mat2 frame=mat2(wind,right);
      vec2 coord=(x-.34*broad-.053*tail)*frame;
      float shortAxis=min(length(dx),length(dy));
      // Wind facets integrated over the ray footprint keep their residual
      // variation across the shorter axis at grazing incidence.
      float aspectLimit=min(footprint,sqrt(footprint*shortAxis));
      float filterSpan=mix(footprint,aspectLimit,seaShape[8].x);
      float gustAmp=.46+.64*slick+.33*smoothstep(-.28,.22,dot(broad,wind));
      float a=1.-smoothstep(.021,.119,filterSpan*seaShape[3].x);
      float b=1.-smoothstep(.013,.085,filterSpan*seaShape[3].y);
      vec2 capUV=seaShape[3].x*vec2(6.7,2.38)*(coord-vec2(.73,.021)*waterTime);
      capUV.x+=.87*e2.x;
      vec3 ribs=field(vec3(capUV,waterTime*.9));
      // Secondary wind sea. Refract the short wave vector around a
      // sloping shoulder, then rotate the gradient back to wind space.
      float yaw=seaShape[14].x;
      float c=cos(yaw),s=sin(yaw);
      mat2 slant=mat2(c,s,-s,c);
      vec2 bend=seaShape[14].y*(broad*frame)*vec2(.15,-.21);
      vec2 smallUV=seaShape[3].y*vec2(14.1,4.76)*((coord+bend)*slant-vec2(.45,-.04)*waterTime);
      vec3 rippleD=field(vec3(smallUV+vec2(.74,-.45)*ribs.x,waterTime*1.52));
      vec2 capillary=a*seaShape[2].z*ribs.yz;
      vec2 crossRipples=b*seaShape[2].w*rippleD.yz;
      // The shortest crossing ripple bends around the higher one. Use
      // both capillary dispersion and the swell for its projected motion.
      vec2 gustUV=vec2(31.,14.)*vec2(coord.x+.22*coord.y-.317*waterTime,coord.y-.18*coord.x-.041*waterTime);
      float resolve=1.-smoothstep(.004,.037,filterSpan);
      vec3 small=field(vec3(gustUV+vec2(.78,.21)*rippleD.x,2.4*waterTime));
      capillary+=resolve*seaShape[6].x*.069*small.yz;
      capillary*=seaShape[6].y;
      float micro=smoothstep(.018,.087,footprint);
      vec2 atSea=vec2(4.5,2.1)*coord-waterTime*vec2(3.53,.17);
      vec3 cascade=field(vec3(atSea+.49*e1.zw,waterTime*.84));
      float resolveFar=micro*(1.-smoothstep(.048,.155,aspectLimit));
      capillary+=resolveFar*seaShape[8].y*cascade.yz;
      vec2 tear=vec2(7.7,4.6)*(coord-vec2(.58,-.06)*waterTime);
      capillary+=resolveFar*seaShape[8].z*field(vec3(tear+.73*cascade.x,waterTime*1.1)).yz;
      vec2 aspect=vec2(1.,seaShape[3].z);
      vec2 slope=capillary*aspect+slant*(crossRipples*aspect);
      // Sharper tips over the exposed shoulder. The lee of the wave is
      // smoother, but retains ripples travelling round from the side.
      float sheltering=clamp(.5+1.7*dot(tail,wind),0.,1.);
      float exposed=mix(1.,.51+1.04*sheltering,seaShape[14].z);
      float ridgeMotion=smoothstep(-.18,.18,dot(broad,wind));
      float rippleWind=mix(1.,.26+.73*ridgeMotion,seaShape[17].z);
      G=broad+rippleWind*(G-broad);
      G+=frame*slope*gustAmp*exposed*rippleWind;
      G+=seaShape[14].w*right*dot(tail,right);

    }
    float J=(1.-S.x)`),o}function Nu(o){let e=te(o,"void main(){",`uniform vec3 sun;
    centroid out vec2 shelterReach;
    void main(){`);return e=te(e,"vec3 displacement=vec3(0.);",`
    vec3 displacement=vec3(0.);
    // Two probes along the sun ray. Carry the elevation of the visible
    // horizon at the swell scale, plus the short-range crest, to the pixel.
    vec2 gaps=clamp(peakLength,.9,28.)*vec2(.086,.287);
    vec2 east=normalize(sun.xz+1.e-5);
    vec2 neighbour=vec2(0.);`),e=te(e,"    displacement.xz+=w.xy",`
    if(study>0.){
      vec2 ahead=t+dot(grad,east)*gaps;
      vec2 sh=sin(ahead);
      vec2 ss=cos(ahead);
      neighbour+=A*vec2(profile(sh.x,ss.x,w.z).x,profile(sh.y,ss.y,w.z).x);
    }
    displacement.xz+=w.xy`),e=te(e,"rest=cameraPosition.xz+position.xz;",`float initial=length(position.xz);
    float t=clamp(log(max(.25,initial)*4.)/11.472103,0.,1.);
    float curve=1.-exp(-t*18.);
    float stretch=pow(t,16.);
    float distance=initial==0.?0.:.25*exp(3.8*t+1.98*curve+5.692103*t*stretch);
    rest=cameraPosition.xz+position.xz*mix(1.,distance/max(.25,initial),study);`),e=te(e,"float spacing=SPACING*length(position.xz)+.02;",`
    float spacing=SPACING*initial+.02;
    float radial=SPACING*(3.8+35.64*(1.-curve)+96.765751*stretch)/11.472103;
    spacing=mix(spacing,max(SPACING*.425,radial)*distance+.004,study);`),e=te(e,"world=vec3(rest.x,0.,rest.y)+displacement;",`
    if(study>0.){
      // A second F1 layer only where four or more vertices span a cell.
      displacement.y+=f1(x,1).x*(1.-smoothstep(.064,.228,spacing/cells[1].x))*seaShape[4].x;
    }
    world=vec3(rest.x,0.,rest.y)+displacement;
    if(study>0.){
      float cellFade=1.-smoothstep(.04,.2,spacing/cells[0].x);
      neighbour+=vec2(f1(x+east*gaps.x,0).x,f1(x+east*gaps.y,0).x)*cellFade;
    }
    shelterReach=(neighbour-displacement.y)/gaps;`),e}var Er=Array.from({length:92},(o,e)=>{let t=on["p"+e];if(!Number.isFinite(t))throw Error("Missing Last light coefficient "+e);return t}),{wind:Uu,direction:Fu,fetch:Ou,height:Bu,swell:zu,chop:ku,crests:Gu,ripples:Vu,azimuth:Hu}=on,Rr={...es,wind:Uu,direction:Fu,fetch:Ou,height:Bu,swell:zu,chop:ku,crests:Gu,ripples:Vu,azimuth:Hu},ns=class extends ts{colors=new Float32Array(Er);enabled={value:1};constructor(e={}){super({...Rr,...e});let n=this.object.children.find(s=>s.renderOrder===0).material;n.uniforms.palette={value:this.colors.subarray(0,16)},n.uniforms.seaShape={value:this.colors.subarray(16)},n.uniforms.study=this.enabled;let i=n.fragmentShader;i=te(i,"uniform vec4 blend;","uniform vec4 palette[4];uniform vec4 blend;"),i=te(i,"vec3 H=normalize(V+sun);",Iu+`
vec3 H=normalize(V+sun);`),i=te(i,"col+=spec*(limit*(1.-exp(-s/limit))/s);",Lu),n.vertexShader=Nu(fo(n.vertexShader)),n.fragmentShader=Du(fo(i)),this.mode(6)}mode(e){super.mode(e===6?5:e),this.enabled&&(this.enabled.value=e===6?1:0)}tune(e){for(let t=0;t<Er.length;t++)this.colors[t]=e["p"+t]??Er[t]}};var po=`
uniform float rolling;
uniform vec4 sea; // depth, overcast, caustic power, glint strength
uniform vec4 settingSun; // world direction and angular radius, zero radius disables
float solarDistance(vec3 ray){
  vec3 offset=ray-settingSun.xyz;
  offset.y*=1.14; // slight vertical compression at the horizon
  return length(offset)/settingSun.w;
}
float night(){return 1.-smoothstep(-.30,-.016,sun.y);}
float weight(){
  return sea.w<0.?0.:max(max(smoothstep(.06,.3,sun.y),night()),sea.y);
}
vec3 lamp(){return normalize(vec3(sun.x,abs(sun.y),sun.z));}
vec3 vault(vec3 d){
  float n=night(),u=max(.0,d.y),h=exp(-5.*u);
  vec3 c=mix(vec3(.045,.182,.45),vec3(.69,.94,1.21),h);
  c=mix(c,mix(vec3(.044,.067,.088),vec3(.39,.46,.54),h),sea.y);
  c=mix(c,vec3(.002,.006,.02)+vec3(.019,.032,.066)*h,n);
  float glare=max(.0,dot(d,lamp()));
  return c+(1.-.91*sea.y)*mix(vec3(.63,.67,.7),vec3(.046,.063,.102),n)*pow(glare,24.);
}
`,Wu=`
vec3 netLight(vec2 p,float px,vec2 shift){
 vec2 a=vec2(0.),b=a;
 float f=5.,g=5.,j=5.;
 vec2 wobble=vec2(sin(waterTime*1.17),cos(waterTime*.93));
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   ivec2 t=ivec2(x,y);
   vec4 q=hash4(ivec2(floor(p))+t);
   vec2 r=vec2(t)+.14+.72*q.xy-fract(p)+.21*wobble*(q.zw-.5);
   float d=dot(r,r);
   j=min(j,max(g,d));
   if(d<g)b=d<f?a:r;
   if(d<f)a=r;
   g=min(g,max(f,d)); f=min(f,d);
 }
 vec2 e=sqrt(max(vec2(f,g),vec2(.00001)));
 vec2 grad=a/e.x-b/e.y;
 float cusp=exp(-17.*(sqrt(j)-e.x));
 float width=.038+.58*px+.019*cusp;
 vec3 z=(e.y-e.x+vec3(-.45,0.,.55)*clamp(dot(grad,shift),-.044,.044))/width;
 return (.036/width)*(.45+.35*length(grad))/(1.+z*z)+.27*cusp;
}
`,Xu=`
// Use the resolved crest and its intermediate slope for transmitted
// colour. The full normal determines the narrow sky reflection.
float wSea=weight();
if(settingSun.w>0.){
 // A ripple catches the whole disc, but cannot reflect its submerged half.
 vec3 normal=normalize(N-N.y*vec3(seaSlope.x,0.,seaSlope.y));
 vec3 ray=reflect(-V,normal);
 float path=(1.-smoothstep(.65,1.25,solarDistance(ray)))*smoothstep(-.01,.018,ray.y);
 col+=vec3(6.,.32,.055)*path*(.19+.81*roughF);
 col.g*=1.-.52*smoothstep(.15,2.,col.r);
 // At grazing angles unfiltered sky reflection used to replace the entire
 // wave field. Carry the swell shading and broken glints to the skyline.
 if(dist>12.){
   float redPath=length(direction-settingSun.xz)/settingSun.w;
   float solar=exp(-.61*redPath*redPath);
   float lift=smoothstep(-.45,1.05,world.y);
   float haze=smoothstep(38.,240.,dist);
   // Broken streaks of reflected sky on the exposed shoulders. Let long
   // crests survive after the fine ripples fall below pixel resolution.
   vec2 along=vec2(dot(rest,across(wind)),dot(rest,wind));
   vec4 ripples=cloud(along*vec2(.34,1.36)-vec2(.08,1.95)*waterTime);
   float textureGain=1.-smoothstep(.65,3.8,footprint);
   float tilt=ray.y+.21*(ripples.r-.5)*textureGain;
   float shoulder=exp(-10.*abs(tilt-.04));
   float spark=exp(-34.*abs(tilt-.045));
   float film=.24+.76*shoulder;
   vec3 farSea=vec3(.031,.018,.036)+vec3(.29,.103,.112)*film*lift;
   farSea+=vec3(.32,.048,.026)*shoulder;
   farSea+=vec3(.85,.082,.022)*solar*(.23+.77*lift)*film;
   farSea+=vec3(4.3,.5,.054)*solar*(.56*shoulder+spark)*(.32+.68*lift);
   farSea+=vec3(2.8,.46,.085)*path;
   vec3 bank=vec3(.19,.072,.097)+vec3(2.8,.18,.045)*solar;
   col=mix(col,mix(farSea,bank,haze*.58),smoothstep(12.,43.,dist));
   horizon=mix(col,bank,haze);
 }
}
if(wSea>0.){
 float nightMix=night(),storm=sea.y,clear=1.-storm;
 vec3 L=lamp(),bent=reflect(-V,N);
 float h=bent.y;
 
 float facing=dot(broad,wind);
 float tilt=smoothstep(-.23,.23,facing);
 float head=world.y/max(.13,hs)+.35*shortHeight;
 float curl=smoothstep(.02,.56,head);
 float crush=smoothstep(.01,.38,1.-J);
 float film=smoothstep(-.17,.23,h);
 float ribbon=exp(-8.*abs(h-.113));
 float backlight=exp(-10.*abs(h-.015));
 float brightness=.24+.76*smoothstep(-.16,.19,L.y-max(shelterReach.x,shelterReach.y));
 float breeze=.61+.34*tilt+.18*curl;
 vec3 base=mix(vec3(.005,.031,.053),vec3(.001,.009,.009),storm);
 vec3 water=base*breeze*(.42+.7*brightness);
 vec3 transmitted=mix(vec3(.003,.042,.053),vec3(.001,.173,.104),storm);
 water+=transmitted*curl*(.19+.71*crush)*(.29+.78*tilt)*brightness;
 vec3 skyR=vault(bent);
 float skyAmount=(.013+ .39*roughF)*(.51+.72*tilt);
 water+=vec3(.005,.009,.014)*(.24+.76*tilt)*(1.-storm*.83);
 float facetFall=exp(-6.3*abs(reflect(-V,avgN).y-.12));
 water+=vec3(.087,.113,.139)*facetFall*(.12+.88*tilt)*brightness;
 water+=skyR*(.21+.79*film)*skyAmount*(.57+.43*brightness);
 water+=mix(vec3(.083,.141,.182),vec3(.118,.126,.129),storm)*ribbon*(.16+.84*film)*(.22+.78*tilt);
 water+=vec3(.085,.124,.152)*backlight*pow(max(0.,1.-nv),2.)*brightness;
 // A slant ray through blue-green water reaches a shallow moving focal net.
 float shallow=1.-smoothstep(.06,.55,sea.x);
 float coast=shallow*(1.-nightMix)*(1.-storm)*smoothstep(.045,.46,L.y);
 if(coast>.001){
   float depth=max(.27,.62+sea.x*5.+.53*world.y+.83*(.55-cloud(rest*.31).x));
   vec3 norm=normalize(mix(facetN,N,.64));
   vec3 ray=refract(-V,norm,.748);
   vec2 bed=world.xz+ray.xz/max(.33,-ray.y)*depth;
   float path=depth/max(.3,-ray.y);
   float px=min(.5,footprint);
   vec2 flow=cloud(.83*bed+.08*waterTime).xy-.5;
   vec2 flow2=cloud(bed*2.7-.115*waterTime).zw-.5;
   vec2 distort=cloud(bed*4.54+flow2+.16*waterTime).xz-.5;
   vec2 lensUV=mat2(.84,-.54,.54,.84)*(bed+.68*flow+.19*flow2+.088*distort);
   vec2 guide=.009*depth*(ray.xz+L.xz);
   vec3 shafts=netLight(lensUV*1.46,px*1.27,guide*1.46);
   #if NC > 2
   vec3 second=netLight(mat2(.8,.6,-.6,.8)*(bed+.42*flow-.16*flow2+.04*distort)*3.56+.06*waterTime,px*3.56,guide*3.56);
   shafts+=second*(.24+.19*flow.x)+1.2*second*shafts;
   #endif
   float reef=(.51+.65*cloud(bed*.21).y)*(.86+.27*cloud(bed*12.).x);
   float pathScale=smoothstep(.17,.8,V.y);
   path*=1.49-.74*pathScale;
   vec3 oceanFloor=vec3(.42,.42,.24)*exp(-path*vec3(2.08,.59,.56))*reef;
   vec3 prism=vec3(.73,.71,.36)*exp(-path*vec3(.53,.27,.39))*shafts*sea.z;
   prism*=smoothstep(.04,.65,V.y)*(1.-smoothstep(.021,.088,px))*(.44+flow.x*.76)*(.23+.94*smoothstep(-.31,.27,flow2.x+flow.y));
   vec3 tropic=oceanFloor+prism+vec3(.001,.092,.218)*(1.-exp(-path*.63));
   water=mix(water,tropic*(1.-roughF)*(.49+.33*tilt+.31*film)+skyR*roughF*(.21+.53*film)*(.62+.44*brightness)+vec3(.035,.081,.149)*ribbon,coast);
 }
 water=mix(water,water*vec3(.065,.092,.146)+vec3(.006,.009,.014)*breeze+skyR*.18*film,nightMix);
 // The small facets occupy less than a pixel at a distance.
 vec3 halfSun=normalize(V+L);
 float deltaSun=1.-clamp(dot(halfSun,N),0.,1.);
 float radius=.00034+min(.014,.22*geoVar+.48*variance);
 float sparkle=exp(-deltaSun/radius)*(.0085/radius)+.033*radius/pow(radius+deltaSun,1.45);
 sparkle*=sea.w*brightness*clear*clear*smoothstep(.01,.18,nv)*smoothstep(.02,.22,dot(N,L));
 vec3 solar=mix(vec3(1.,.94,.83),vec3(.78,.84,1.)*.31,nightMix);
 // Subpixel highlights survive in clusters around the solar reflection.
 float scatter=exp(-deltaSun/(.004+.21*geoVar));
 float glitter=mix(.07,1.73,smoothstep(.39,.8,cloud(x*12.+.46*e2.xz-.74*waterTime).x));
 water+=solar*(sparkle+scatter*coast*.56*glitter*sea.w);
 water+=solar*sea.w*coast*pow(max(0.,dot(bent,L)),143.)*glitter*1.44;
 // Moving crests pick up transmitted green and a sliver of sky.
 // Keep this response independent of the whitecaps slider.
 if(rolling>0.){
   float lip=crush*smoothstep(-.18,.34,head);
   float graze=exp(-11.*abs(reflect(-V,avgN).y-.083));
   float r=rolling*(1.-nightMix)*(1.-coast);
   water*=1.-r*vec3(.37,.26,.38)*(1.-film*.45);
   water+=r*(vec3(.001,.062,.025)*lip*(.37+.63*tilt)
     +vec3(.025,.027,.029)*(.025+.14*film+1.12*ribbon+1.7*graze)*(.36+.64*brightness));
 }
 // Compressed shoulders carry fresh foam. Wind stretches older foam in
 // the lee, where only the thinner boundaries of the bubbles survive.
 if(foam>.0){
   vec2 pos=vec2(dot(wind,x),dot(across(wind),x));
   vec2 drift=pos-vec2(.81,.06)*waterTime-.48*broad;
   vec4 pocket=cloud(drift*vec2(1.6,.84));
   vec4 tear=cloud(drift*vec2(4.,2.8)+pocket.xz);
   vec4 eddy=cloud(9.*drift+tear.zw);
   vec2 foamUV=drift+.77*pocket.xy+.24*tear.yz+.077*eddy.xy+.032*cloud(21.*drift+eddy.zy).yz;
   foamUV.y*=.43;
   // In heavy seas the foam follows the moving roller and is pulled
   // along its crest. Fade the cellular lace independently of caustics.
   vec3 lines=vec3(0.);
   if(rolling<1.)lines=netLight(foamUV*6.37,footprint*1.56,vec2(0.))*(1.-rolling);
   float spray=cloud(foamUV*23.+eddy.wy).z;
   float fine=cloud(41.*drift+eddy.xz).y;
   float froth=smoothstep(.33,.79,.43*spray+.19*eddy.y+.38*fine);
   float grain=smoothstep(.25,.72,spray*.66+.34*tear.x);
   float edge=clamp(.49*lines.y+.37*grain+.83*froth,0.,1.);
   float whiteTop=smoothstep(.39,.78,head*.7+.4*crush+.36*(pocket.y-.5)+.39*(tear.x-.5));
   float wake=smoothstep(-.14,.47,curl*.59+.59*crush+.49*pocket.x+.33*tear.x-.6);
   float coverage=whiteTop*(.14+.97*edge)*(.45+.53*tilt)+wake*(.006+.37*lines.y)*(.17+.84*grain);
   float bubbles=cloud(foamUV*8.+pocket.yx).w;
   float lace=1.-smoothstep(.0,.08+.14*footprint,abs(bubbles+.21*pocket.x-.58));
   float activeFoam=smoothstep(.21,.56,.59*head+.61*crush+.23*(pocket.w-.6));
   float comb=1.-smoothstep(.0,.08+.18*footprint,abs(.19*(spray-.5)+eddy.z*.31+.77*tear.x-.55));
   coverage+=.55*wake*lace*grain+.32*wake*comb*(.34+fine);
   coverage+=activeFoam*(.17+.54*froth)*(.19+.81*tilt);
   float billow=cloud(vec2(pos.x-.87*waterTime,pos.y)*vec2(4.,2.)+.54*tear.yz).y;
   float blown=smoothstep(.15,.83,head+.32*crush+.32*(billow-.51));
   coverage+=.48*blown*storm*(.11+fine)*smoothstep(.2,.82,foam);
   coverage*=1.-.53*storm*(1.-smoothstep(.22,.74,.5+.28*head+.51*(tear.w-.51)));
   vec3 surf=mix(vec3(.71,.81,.88),vec3(.04,.065,.09),nightMix)*(.49+.51*brightness);
   // The forward-facing sheet remains green under the thin lip.
   float faceMask=.44+.45*tilt+.17*grain;
   float veil=smoothstep(.0,.49,facing+.14*grain+.26*head);
   water+=vec3(.001,.017,.007)*storm*(1.-veil)*activeFoam;
   float cut=coverage*(.49+.53*faceMask)*(.36+.77*veil);
   if(rolling>0.){
     float crestBand=smoothstep(.33,.75,head*.66+.49*crush+.23*(billow-.5)+.19*(pocket.y-.5));
     float filament=cloud(foamUV*vec2(12.,2.8)+.5*eddy.yx).z;
     float crestHit=smoothstep(-.2,.39,tilt-.36+.34*(tear.w-.5));
     float plume=crestBand*(.26+.89*crestHit)*(.11+.49*grain+.54*filament+.34*froth)*(.31+.69*veil);
     float streak=(.033+1.06*wake)*(.89*comb+.67*lace)*(.21+.99*fine)*(.12+.88*filament);
     float fan=cloud(vec2(pos.x-.95*waterTime,pos.y)*vec2(4.5,1.66)+.39*tear.yz).z;
     streak+=wake*smoothstep(.43,.84,fan)*(.25+.49*grain)*(.13+.74*comb+.44*lace);

     float broken=smoothstep(.22,.74,.61*fine+.39*eddy.x);
     cut=mix(cut,plume*(.43+.56*broken+.28*fan)+streak,rolling);
   }
   water=mix(water,surf,clamp(cut*foam*foam,0.,.97));
 }
 col=mix(col,water,wSea);
 horizon=mix(horizon,vault(normalize(vec3(direction.x,.012,direction.y))),wSea);
 fog=mix(fog,1.-exp(-dist*.00056*(.18+mist+storm*1.1+mist*mist*.81)),wSea);
}
`,qu=`
uniform float waterTime;
float hazeNoise(vec2 p){
 vec2 i=floor(p),u=fract(p);
 u=u*u*(3.-2.*u);
 vec4 d=vec4(0.,1.,113.,114.)+dot(i,vec2(1.,113.));
 vec4 a=fract(sin(d)*43758.5);
 return mix(mix(a.x,a.y,u.x),mix(a.z,a.w,u.x),u.y);
}
float sheet(vec2 q){
 mat2 spin=mat2(1.64,-1.23,1.23,1.64);
 float f=.0,g=.52;
 for(int i=0;i<5;i++){
   f+=g*hazeNoise(q);
   q=spin*q+1.71;
   g*=.49;
 }
 return f;
}
// Drift two decks at different angular speeds. Use the same light
// bearing and low cloud tint as the water, with a veil at the horizon.
vec3 cloudSky(vec3 d,vec3 sky){
 float nightSky=night(),storm=sea.y,y=max(.0,d.y);
 vec2 p=d.xz/sqrt(y*y+.005);
 p=mat2(.91,.42,-.42,.91)*p*vec2(1.39,1.16)+vec2(.022,.032)*waterTime;
 float detail=sheet(p+sheet(p*.61)*1.14);
 float leading=sheet(p*.69+detail*1.22-vec2(.014,.019)*waterTime);
 float cloud=smoothstep(.57-.38*storm,.82-.21*storm,.54*detail+.54*leading);
 float edge=sheet(p+normalize(lamp().xz)*.18);
 float silver=clamp(.52+1.75*(detail-edge),.06,1.);
 float sunlit=pow(max(0.,dot(lamp(),d)),6.);
 vec3 dim=mix(vec3(.33,.48,.68),vec3(.014,.024,.041),storm);
 vec3 lit=mix(vec3(1.25,1.28,1.34),vec3(.32,.43,.48),storm);
 vec3 scattering=mix(dim,lit,silver)*(.91+.72*sunlit);
 scattering*=mix(vec3(1.),vec3(.029,.039,.068),nightSky);
 float lowHaze=exp(-y*(12.-min(7.,mist*1.5)));
 vec3 bank=mix(sky,scattering,cloud*(1.-lowHaze)*(.84+.15*storm));
 vec3 mistTint=vault(normalize(vec3(d.x,.012,d.z)));
 return mix(bank,mistTint,.67*lowHaze*smoothstep(.4,4.2,mist));
}
`;function mo(o,e=new pe(0,0,0,0)){let t=new pe(1,0,1,-1),[n,i]=o.object.children,s=n.material,r=i.material;s.uniforms.sea=r.uniforms.sea={value:t},s.uniforms.settingSun=r.uniforms.settingSun={value:e},r.uniforms.waterTime=s.uniforms.waterTime;let a=(l,h,u)=>{if(l.split(h).length!==2)throw Error("Missing sea anchor "+h);return l.replace(h,()=>u)},c="world=vec3(rest.x,0.,rest.y)+displacement;";return s.vertexShader=`uniform vec4 settingSun;
centroid out vec2 seaSlope;
`+a(s.vertexShader,c,`
   seaSlope=vec2(0.);
   if(settingSun.w>0. && distance>17. && distance<320.){
     vec2 q=vec2(dot(rest,wind),dot(rest,across(wind)));
     vec3 kx=vec3(.118,.15,.25),kz=vec3(-.053,.091,-.125);
     vec3 k=vec3(.129,.175,.28);
     vec3 phaseLong=kx*q.x+kz*q.y-sqrt(9.81*k)*waterTime;
     vec3 resolved=1.-smoothstep(.85,2.25,k*spacing);
     float reach=smoothstep(17.,76.,distance);
     vec3 heights=vec3(.76,.57,.34)*resolved*reach;
     displacement.y+=dot(heights,sin(phaseLong));
     seaSlope=dot(heights*kx,cos(phaseLong))*wind+dot(heights*kz,cos(phaseLong))*across(wind);
   }
   `+c),s.fragmentShader=`centroid in vec2 seaSlope;
`+s.fragmentShader,s.fragmentShader=a(s.fragmentShader,"void main(){",po+Wu+`
void main(){`),s.fragmentShader=a(s.fragmentShader,"float rim=(1.-smoothstep(.00045",Xu+`
float rim=(1.-smoothstep(.00045`),r.fragmentShader=a(r.fragmentShader,"void main(){",po+qu+`
void main(){`),r.fragmentShader=a(r.fragmentShader,"finishColor(c+direct*(disk*180.+1.9*exp(-65.*length(d-sun))));",`
 vec3 ordinary;
 if(settingSun.w>0.){
   // Measure the limb in view rays so the real horizon and wave crests
   // occlude it as the camera moves. Keep a soft edge at either quality.
   float r=solarDistance(d);
   float aa=max(.014,.95*fwidth(r));
   float limb=1.-smoothstep(1.-aa,1.+aa,r);
   float altitude=d.y/settingSun.w;
   float heat=smoothstep(-.1,1.1,altitude);
   vec3 ember=mix(vec3(7.7,.052,.11),vec3(14.5,.87,.13),heat);
   ember*=1.-.11*pow(min(1.,r),6.);
   vec3 halo=vec3(2.4,.067,.019)*(.76*exp(-1.2*r*r)+.46*exp(-9.*abs(r-1.)));
   // Thin sea haze softens the lowest sliver and merges it with the reflection.
   float haze=.31*exp(-10.*max(0.,altitude));
   ordinary=mix(c+halo,ember,limb*(1.-haze));
 }else ordinary=c+direct*(disk*180.+1.9*exp(-65.*length(d-sun)));
 float gap=length(d-lamp());
 vec3 beam=mix(vec3(6.,5.,4.),vec3(.59,.79,1.),night());
 vec3 clouds=vault(d)+beam*pow(1.-sea.y,3.)*(exp(-44.*gap)+5.*(1.-smoothstep(.006,.0075,gap)));
 finishColor(mix(ordinary,cloudSky(d,clouds),weight()));`),t}var go={wind:["Wind swell",{frame:3,p21:.13,p22:.86,p26:.07,p27:.1,p30:.46,p68:.37,p69:.49,wind:7.1,fetch:18,direction:29,height:1.34,swell:.48,crests:1.24,ripples:1.37,chop:1.38,whitecaps:.08,sun:26.2,azimuth:56.5,ev:-.03,p24:1.04,sparkle:.33}],lagoon:["Clear lagoon",{frame:1315,p21:.1,p22:1.02,p26:.108,p27:.092,p30:.72,p68:.73,p69:.67,wind:5.8,fetch:9,direction:-17,height:1.64,swell:.17,crests:.6,ripples:1.02,chop:1.04,sun:26.3,azimuth:-19.7,depth:.07,light:1.36,sparkle:.21,ev:-.24}],storm:["Wild storm",{frame:793,p21:.27,p22:.96,p26:.097,p27:.081,p30:.67,p68:.35,p69:.32,wind:11.2,fetch:26,direction:-40,height:1.65,swell:1.2,crests:1.21,ripples:1.29,chop:1.38,whitecaps:.94,sun:28,azimuth:19.5,cover:.91,ev:-.47,mist:1.85}],noon:["Tropical noon",{wind:5.9,fetch:11,p68:.54,p69:.63,p21:.14,p22:.78,height:1.23,swell:.24,crests:.78,ripples:1,depth:.207,light:1.55,sparkle:.67,sun:72,azimuth:-17,ev:-.28}],glass:["Glass",{wind:3.3,fetch:10,height:.69,swell:.21,crests:.43,ripples:.46,chop:.74,sun:18,azimuth:-12,sparkle:.31,ev:-.47}],gale:["Gale",{frame:54,wind:9.4,fetch:21,direction:34,height:1.43,swell:.91,chop:1.34,p30:.69,p26:.1,p21:.31,ripples:1.39,crests:1.1,whitecaps:.79,cover:.44,sun:33,azimuth:39,ev:-.47}],mist:["Sea mist",{wind:5.4,fetch:24,height:1.17,swell:.39,sun:12,azimuth:6,mist:4.85,cover:.75,ev:-.47}],night:["Moonlit night",{wind:6.4,fetch:18,height:1.12,swell:.31,crests:.75,ripples:.91,sun:-17,azimuth:-8,sparkle:.47,ev:-.14}]};var{sin:Re,cos:is,exp:Pr,log:Yu,floor:cn,imul:ln}=Math;function ss(o,e,t){let n=Math.max(0,Math.min(1,(t-o)/(e-o)));return n*n*(3-2*n)}var bt=new Float64Array(4);function vo(o,e){let t=ln(o&1023,1664525)+1013904223,n=ln(e&1023,1664525)+1013904223;t+=ln(n,1664525),n+=ln(t,1664525),t^=t>>>16,n^=n>>>16,t+=ln(n,1664525),n+=ln(t,1664525),t^=t>>>16,n^=n>>>16,bt[0]=(t&65535)/65535,bt[1]=(n&65535)/65535,bt[2]=(t>>>16)/65535,bt[3]=(n>>>16)/65535}var Ut=new Float64Array(12);function Cr(o,e,t){let n=cn(o),i=cn(e),s=ss(0,1,o-n),r=ss(0,1,e-i);for(let a=0;a<4;a++)Ut[t+a]=0;for(let a=0;a<4;a++){vo(n+(a&1),i+(a>>1));let c=(a&1?s:1-s)*(a>>1?r:1-r);for(let l=0;l<4;l++)Ut[t+l]+=c*bt[l]}}function xo(o,e,t,n){let i=o.seaShape.value,s=o.cells.value,r=n*4,a=n?-.21:.12,c=o.wind.value,l=is(a)*c.x-Re(a)*c.y,h=is(a)*c.y+Re(a)*c.x,u=o.sharp.value*i[50+n],d=(l*e+h*t)/s[r]-s[r+2],f=(l*t-h*e)/((n?1.5:1.7)*i[48+n]*s[r]),p=(d*349+f*578)*.00613592315+s[r+3],m=(-d*517+f*230)*.00613592315-s[r+3];d+=Re(p)*i[0]*.107,f+=Re(m)*i[0]*.057;let g=0;for(let w=cn(d)-1;w<=cn(d)+1;w++)for(let M=cn(f)-1;M<=cn(f)+1;M++){vo(w+137*n,M+137*n);let _=s[r+3]+6.283185*bt[2],S=w+.5+.64*(bt[0]-.5)+.095*is(_)-d,C=M+.5+.64*(bt[1]-.5)+.095*Re(_)-f;g+=Pr(-u*(S*S+C*C))}let x=-Yu(g)/u-(.151-.65/u);return s[r+1]*i[2+n]*(x+i[1]*i[54+n]*(x*x-.013))*(n?i[16]:1)}function zn(o,e,t,n){let i=o.peakLength.value,s=o.peakK.value,r=.6+.03*i,a=e/(14+i),c=t/(14+i),l=e+r*(Re(.86*a+.64*c)+Re(-1.33*a+.69*c+1.74)),h=t+r*(Re(-.68*a+.98*c)+Re(.79*a+1.31*c+1.74)),u=Math.max(30,2.2*i),d=l/u+o.gustShift.value.x,f=h/u+o.gustShift.value.y;Cr(d,f,0),Cr(2*d+3.4,2*f+3.4,4);let p=.46+1.08*(.68*Ut[1]+.32*Ut[7]),m=o.groups.value,g=o.wave.value,x=o.motion.value;for(let S=0;S<12;S+=4){Cr(l*m[S]+m[S+1]+S*4.365,h*m[S]+m[S+2]+S*4.365,S);for(let C=S;C<S+4;C++)Ut[C]=.08+1.75*ss(.22,.78,Ut[C])}let w=xo(o,l,h,0)+xo(o,l,h,1),M=e,_=t;for(let S=0;S<g.length;S+=4){let C=g[S+2];if(C>=2.513274)continue;let E=g[S],T=g[S+1],v=C*(E*l+T*h)+x[S]+x[S+1]*Re(.11*C*(E*h-T*l)+S*.59975),b=g[S+3]*Ut[(C<2.5*s?0:C<18*s?4:8)+(S>>2&3)]*(1+(p-1)*x[S+3]),A=Re(v),R=is(v),P=.5+.5*A,I=1.8*P*P+.34*P**6-.7516992-.24*P*R*R*R;w+=b*(A+(I-A)*o.blend.value.x*ss(.35,1.8,C/s)),M+=E*o.Q.value*b*R,_+=T*o.Q.value*b*R}return n.set(M,w,_)}var rs=class{pos=new y;normal=new y(0,1,0);points=Array.from({length:5},()=>new y);q=new _e;axis=new y(0,1,0);error=0;step(e,t,n,i,s,r,a){let[c,l,h,u,d]=this.points;zn(e,n,i,c),zn(e,n-.62,i,l),zn(e,n+.62,i,h),zn(e,n,i-.62,u),zn(e,n,i+.62,d);let f=.4*c.y+.15*(l.y+h.y+u.y+d.y);c.y=Math.max(f,c.y-.075);let p=d.sub(u).cross(h.sub(l)).normalize();p.y<.72&&(p.y=.72),p.normalize(),this.normal.lerp(p,a>0?1-Pr(-8*a):1).normalize(),this.pos.lerp(c,a>0?1-Pr(-22*a):1),this.pos.y=Y.clamp(this.pos.y,c.y-.064,c.y+.064),this.error=this.pos.y-f,t.position.copy(this.pos),t.quaternion.setFromUnitVectors(this.axis,this.normal).multiply(this.q.setFromAxisAngle(this.axis,s+.06*Re(r*.71+n)))}};var Zu=`
float boatCrest=0., boatShadow=0., boatFoam=0., boatGlint=0.;
vec2 boatSlope=vec2(0.);
if(footprint<.19 && length(world.xz-cameraPosition.xz)<14.){
  for(int j=0;j<5;j++){
    vec2 d=world.xz-rafts[j].xy;
    float rr=dot(d,d);
    if(rr>10.) continue;
    float r=sqrt(rr);
    vec2 radial=d/max(.01,r);
    vec4 wake=raftMotion[j];
    float lee=clamp(dot(radial,wake.xy),-.46,.46);
    float edge=r-.902+.018*sin(dot(world.xz,vec2(14.,8.))+raftTime*2.7);
    boatShadow=max(boatShadow,1.-smoothstep(.65,1.31,r));
    boatFoam+=exp(-64.*abs(edge))*(.33+.67*wake.z);
    if(edge<-.04) continue;
    // Outward gravity wave packets from the contact line. Earlier crests
    // lag the moving tube. Keep the leading side compressed and the wake broad.
    float travel=edge*(1.+lee*.53);
    float offset=float(j)*2.39996;
    float drift=.55*sin(6.7*dot(radial,vec2(.81,.59))+offset+raftTime*.87)
               +.35*sin(11.*dot(radial,vec2(-.43,.88))-raftTime*1.1);
    float phase=travel*20.8-raftTime*12.7+offset+drift+world.y*1.6;
    float band=travel*13.9-raftTime*10.4-offset+.6*drift;
    float packet=.69+.31*sin(travel*5.2-raftTime*2.0+offset);
    float fade=smoothstep(-.04,.05,edge)*(1.-smoothstep(1.05,2.1,travel));
    float amplitude=fade*exp(-1.06*travel)*packet*(.9+.57*wake.z-.35*lee)
                   *(1.-smoothstep(.036,.16,footprint));
    boatSlope+=radial*amplitude*(.122*cos(phase)+.055*cos(band));
    boatCrest+=amplitude*(.73*sin(phase)+.27*sin(band));
    float lip=smoothstep(.72,.99,cos(phase-.83+.38*cos(band)));
    boatGlint+=lip*amplitude*(.6+.4*sin(band-1.6*drift));
  }
  G+=boatSlope;
  broad+=boatSlope*.65;
}
`,Ju=`
col*=1.-boatShadow*.79;
float floatCrestLight=max(boatCrest,0.);
col*=1.+.39*clamp(boatCrest,-1.,1.);
col+=vec3(.11,.18,.21)*min(1.,boatGlint)*mix(.09,1.,smoothstep(-.28,.25,sun.y))/max(.9,exposureHint);
col+=(vec3(.105,.157,.16)*boatFoam+vec3(.08,.14,.145)*floatCrestLight*floatCrestLight)
    *mix(.12,1.,smoothstep(-.28,.25,sun.y))/max(.9,exposureHint);
`;function _o(o){let e=new Float32Array(20).fill(1e3),t=new Float32Array(20),n=new Float32Array(15),i={value:0};Object.assign(o.uniforms,{rafts:{value:e},raftMotion:{value:t},raftTime:i});let s="float J=(1.-S.x)",r="float rim=(1.-smoothstep(.00045",a=o.fragmentShader;if(!a.includes(s)||!a.includes(r))throw Error("Missing float shader anchor");return o.fragmentShader=`uniform vec4 rafts[5],raftMotion[5]; uniform float raftTime;
`+a.replace(s,Zu+s).replace(r,Ju+r),{begin(c){i.value=c,e.fill(1e3)},emit(c,l,h){let u=c*4,d=c*3;if(e[u]=l.x,e[u+1]=l.z,h>0&&t[u+3]){let f=1-Math.exp(-4.3*h),p=(l.x-n[d])/h,m=(l.z-n[d+2])/h,g=Math.min(1,Math.abs(l.y-n[d+1])/h*2.8+Math.hypot(p,m)*1.3);t[u]+=(Math.max(-.55,Math.min(.55,p))-t[u])*f,t[u+1]+=(Math.max(-.55,Math.min(.55,m))-t[u+1])*f,t[u+2]+=(g-t[u+2])*f}else t[u]=t[u+1]=t[u+2]=0,t[u+3]=1;n[d]=l.x,n[d+1]=l.y,n[d+2]=l.z}}}var{lerp:kn,clamp:as,smootherstep:Ir}=Y,$u=new y(0,1,0),Qe=new y,je=new y,hn=new y,os=new _e,Fe=new y,Lr=["friend","water","sky","viewer","horizon","friend","water","viewer","sky","horizon","water"];function Dr(o,e,t){let n=Math.atan2(o,e);return Math.abs(n)>2.24&&n*t<0?n+t*2*Math.PI:n}function yo(o,e,t,n,i,s,r){let{root:a,head:c}=o,l=a.parent,h=a.name==="frog",u=h?-1:l.position.x<t.x?1:-1,d=i*(.248+.027*e)+e*2.37+.123*Math.sin(.82*i+e),f=Math.floor(d),p=d-f,m=Ir(p,.012,.35),g=i*(.87+.09*e)+e*4.35,x=Ir(s,.015+.018*e,.34+.021*e),w=Ir(s,.042+.017*e,.44+.022*e);os.copy(l.quaternion).invert(),hn.copy(a.position).applyQuaternion(l.quaternion).add(l.position);function M(U){let F=Lr[(U+Lr.length)%Lr.length];if(F==="viewer")Fe.copy(t).y+=.916;else if(F==="friend"&&n)Fe.copy(n.position).y+=.84;else{let O=F==="horizon"?-u*1.11:F==="sky"?u*.87:u*.31;Fe.set(Math.sin(O)*2,F==="water"?-.9:F==="sky"?.78:.07,Math.cos(O)*2).applyQuaternion(l.quaternion).add(hn)}return Fe.sub(hn).applyQuaternion(os),[as(Dr(Fe.x,Fe.z,u),-1.42,1.42),as(-Math.atan2(Fe.y,Math.hypot(Fe.x,Fe.z)),h?-.78:-.37,.47)]}let[_,S]=M(f-1),[C,E]=M(f),T=kn(_,C,m),v=kn(S,E,m);Qe.copy(t),Qe.y+=r,a.userData.screenHeight=r,Qe.z-=8.7,je.copy(Qe).sub(hn).applyQuaternion(os);let b=Dr(je.x,je.z,u),A=kn(T*.32,b-u*.29,w);a.quaternion.setFromAxisAngle($u,A),h||(a.position.x=-.18*Math.sin(A),a.position.z=-.18*Math.cos(A)),je.copy(Qe).sub(l.position).applyQuaternion(os).sub(a.position);let R=Dr(je.x,je.z,u),P=-Math.atan2(je.y,Math.hypot(je.x,je.z)),I=kn(T,R,x)+(.084-.054*x)*Math.sin(g),L=kn(v,P,x)+.019*Math.cos(g*1.34);c.rotation.set(as(L,-.85,.56),as(I-A,-1.13,1.13),.039*Math.cos(.74*g)-.026*u*x,"YXZ")}function So(o,e){return o.head.getWorldPosition(hn),o.head.getWorldDirection(Fe),Qe.copy(e),Qe.y+=o.root.userData.screenHeight,Qe.z-=8.7,Fe.dot(Qe.sub(hn).normalize())}var ls=["tiger","dog","monkey","gorilla","frog"];function Gn(o){o.removeFromParent(),o.traverse(e=>{let t=e;t.geometry?.dispose(),t.material?.map&&(t.material.map.image?.close?.(),t.material.map.dispose()),t.material?.dispose()})}function Ku(o,e,t,n,i){let s=o[e]/i,r=o[e+1]/i,a=o[e+2]/i;for(let c of t)for(let l=0;l<c.length;l+=3)if((c[l]-s)**2+(c[l+1]-r)**2+(c[l+2]-a)**2<2e-7){for(let u=0;u<3;u++)o[e+u]=c[l+u]*n;return}for(let c=0;c<3;c++)o[e+c]*=n/i}function Mo(o,e,t,n,i,s){let r=1+(s-1)*i;for(let f=0;f<3;f++)o[t+f]*=r;if(!n)return;let a=.29*n,c=Math.cos(a),l=Math.sin(a),h=o[t+1]+1.91,u=o[t+2]-.37;o[t+1]=c*h-l*u-1.91,o[t+2]=l*h+c*u+.37;let d=e[t+1];e[t+1]=c*d-l*e[t+2],e[t+2]=l*d+c*e[t+2]}async function bo(o,e){let t=await e(o),n=o==="frog",i=t.indexOf(10)+1,{parts:s,neck:r,strands:a,pelt:c}=JSON.parse(new TextDecoder().decode(t.subarray(0,i))),l=g=>t.slice(i,i+=g),h=new Ue,u=new Ue;h.add(u),h.name=o,u.scale.setScalar(n?1:o==="monkey"||o==="gorilla"?1.49:1.41);let d=o==="monkey"?1.23:o==="gorilla"?1.24:1.13,f=[];u.position.set(0,n?0:.124,n?0:o==="gorilla"?.22:.14);let p=n?.139:.128;h.scale.setScalar(p);let m=[1.55,2.4,1.25,4.6,1.35][ls.indexOf(o)];try{for(let[g,x,w,M,_]of s){let S=Float32Array.from(new Int16Array(l(g*6).buffer),U=>U/(_?2e3:1e4)),C=Float32Array.from(new Uint16Array(l(g*4).buffer),U=>U/65535),E=Float32Array.from(new Int8Array(l(g*3).buffer),U=>U/127),T=l(g),v=_&&r?Float32Array.from(l(g),U=>U/255):null;if(!_&&!w&&f.push(S),n&&l(g*15),_)for(let U=0;U<g;U++){let F=v?.[U]??0;F===1?Ku(S,U*3,f,u.scale.x,d):Mo(S,E,U*3,T[U]/255,F,u.scale.x/d)}let b=new Uint16Array(l(6*x).buffer),A=await createImageBitmap(new Blob([l(M)],{type:"image/webp"}),{imageOrientation:"flipY"}),R=new Ye(A);R.colorSpace=ve,R.needsUpdate=!0;let P=new fe;for(let[U,F,O]of[["position",S,3],["normal",E,3],["uv",C,2]])P.setAttribute(U,new re(F,O));P.setIndex(new re(b,1));let I=new _t({map:R,shininess:w?80:8,specular:w?12041674:1381657,side:On});I.color.multiplyScalar(w?1.64:m),o==="monkey"&&!_&&!w&&x<g/2&&I.color.multiply(new q(1.65,2.4,3.8));let L=new Ae(P,I);v&&(P.setAttribute("neck",new re(v,1)),L.userData.neckJoint=u),(_?h:u).add(L)}for(let g of[!1,!0]){let x=g?c:a;if(!x)continue;let w=g&&r?20:19,M=g||o==="monkey"?3:1,_=!g&&o==="gorilla"?.29:1,S=new DataView(l(x*w).buffer),C=x*M*2,E=new Float32Array(C*3),T=new Float32Array(C*3),v=new Float32Array(C*3),b=new Float32Array(C);for(let P=0;P<x;P++){let I=w*P,L=S.getUint8(I+18),U=L>127?92:210,F=w===20?S.getUint8(I+19)/255:0;for(let O=0;O<M;O++){let X=(P*M+O)*6;for(let V=0;V<3;V++){let oe=S.getInt8(I+9+V)/U,le=O?Math.sin(P*13.7+V*37+O*3.1):0;E[X+V]=S.getInt16(I+V*2,!0)/(g?2e3:1e4)+le*.007,v[X+V]=v[X+V+3]=S.getInt8(I+12+V)/127;let ce=g?.029:O?.016:0;E[X+V+3]=E[X+V]+oe*(.8-.09*O)+le*.019+v[X+V]*ce;let ne=(S.getUint8(I+15+V)*_/255)**2.2*m;T[X+V]=ne*.76,T[X+V+3]=ne*(1.2+.22*Math.sin(P*23+O))}if(g)for(let V of[X,X+3])b[V/3]=F,Mo(E,v,V,(L&127)/127,F,u.scale.x/d)}}let A=new fe;A.setAttribute("position",new re(E,3)),A.setAttribute("color",new re(T,3)),A.setAttribute("normal",new re(v,3));let R=new xt(A,new en({vertexColors:!0,transparent:!0,opacity:g?.46:.23,depthWrite:!1}));g&&(A.setAttribute("neck",new re(b,1)),R.userData.neckJoint=u),(g?h:u).add(R)}if(i!==t.length)throw Error("Unknown seated model layout");return{root:h,head:u}}catch(g){throw Gn(h),g}}function wo(o){let e=new Ue,t=[],n=[],i=[],s=[],r=16774879,a=1513779,h=[311229,16729464,16759575,16738092,3654286][o],u=[481398,12720216,16742670,3614021,1074521][o],d=[16239440,16751277,16768853,16758056,12377945][o];function f(T,v,b=0,A=0,R=0){let P=t.length/3,I=new q(v);T.translate(b,A,R);let{position:L,normal:U}=T.attributes;for(let F=0;F<L.count;F++){t.push(L.getX(F),L.getY(F),L.getZ(F)),n.push(U.getX(F),U.getY(F),U.getZ(F));let O=Y.clamp(.89+.31*L.getY(F)+.14*U.getY(F),.42,1.05);i.push(I.r*O,I.g*O,I.b*O)}for(let F of T.index.array)s.push(F+P);T.dispose()}function p(T,v,b,A,R,P,I,L=0){f(new It(1,24,16).scale(R,P,I).rotateX(L),T,v,b,A)}function m(T,v,...b){f(new Dn(new nn(b.map(A=>new y(...A))),32,v,12),T)}let g=(T,v,b,A,R,P=0)=>f(new vt(T,v,8,Math.max(4,Math.round((T<.6?14:22)*A)),A).rotateZ(b).rotateX(-Math.PI/2),R,0,P,0),x=2*Math.PI;function w(T,v,b){let A=Math.max(4,Math.round((v-T)*56)),R=new vt(.68,.251,32,A,v-T).rotateZ(T).rotateX(-Math.PI/2),{position:P,normal:I}=R.attributes;for(let L=0;L<P.count;L++){let U=L%(A+1)/A,F=T+(v-T)*U,O=Math.min(U,1-U),X=Math.exp(-22*O),V=.006*X+.0016*Math.cos(2*x*U),oe=I.getX(L),le=I.getY(L),ce=I.getZ(L);P.setXYZ(L,P.getX(L)-V*oe,P.getY(L)-V*le,P.getZ(L)-V*ce);let ne=(U<.5?-1:1)*X*.26,xe=1/Math.sqrt(1+ne*ne);I.setXYZ(L,(oe-ne*Math.sin(F))*xe,le*xe,(ce-ne*Math.cos(F))*xe)}f(R,b)}for(let T=0;T<16;T++){let v=(T-.5)*x/16,b=v+x/16,A=T%4===0;w(v,b,A&&(o===0||o===3)?r:A&&o===4?d:h);let R=o===0?u:o===3?a:d;if(A&&(o===0||o>2))for(let P of[v,b])for(let[I,L]of[[0,R],[.033,o===0?d:h]]){let U=P+I*(P===v?-1:1),F=new vt(.68,.2526,32,3,.016).rotateZ(U-.008).rotateX(-Math.PI/2);f(F,L)}}g(.929,.006,0,x,u),g(.911,.004,0,x,d,.098),g(.905,.0034,0,x,o===4?u:r,.114);let M=new It(1,80,28),_=M.attributes.position;for(let T=0;T<_.count;T++){let v=_.getX(T),b=_.getY(T),A=_.getZ(T),R=v*v+A*A,P=(.5+.5*Math.cos(16*Math.atan2(v,A)))**5,I=b>=0?R*(.097-.012*P):0;_.setXYZ(T,v*.495,.064*b+I,A*.495)}M.computeVertexNormals(),f(M,h),g(.401,.005,0,x,u,.097),g(.39,.004,0,x,d,.097);for(let T of[-1,1]){let v=o===0?T*.83:T*1.57,b=(A,R)=>[.68*Math.sin(v+A),R,-.68*Math.cos(v+A)];for(let A of[-.2,.2]){let[R,P,I]=b(A,.244);p(u,R,P,I,.073,.014,.073),p(a,R,P+.012,I,.051,.012,.051)}m(a,.021,b(-.2,.25),b(-.15,.307),b(0,.32),b(.15,.307),b(.2,.25));for(let A=-3;A<=3;A++){let R=v+A*.036;f(new vt(.0218,.0037,7,14).rotateY(Math.PI/2-R),A===-3||A===3?d:3620950,...b(A*.036,.32-8e-4*A*A))}}let S=o===0?-.234:.22,C=-Math.sqrt(.68*.68-S*S);for(let[T,v,b]of[[.055,.248,u],[.043,.255,a],[.034,.267,r],[.026,.274,u]])f(new tn(T,T,.012,28),b,S,v,C);if(p(d,S,.28,C,.018,.002,.003),o===1||o===2){let T=o===1,v=T?-.55:.55,b=T?1.03:.64;if(T?m(h,.097,[v,.15,.41],[v,.49,.49],[v,.74,.38],[v,.95,.44],[v,b,.6]):p(h,v,.36,.48,.19,.28,.18),p(h,v,b,.59,.19,.195,.215),p(T?r:16737562,v,b-.04,.803,.135,.077,.139,T?.48:0),T){p(a,v,b-.116,.885,.1,.079,.075,.68);for(let A of[-1,0,1])p(A===0?d:h,v+.047*A,b+.175,.503,.041,.087,.049,-.68)}else{p(16751638,v,b-.073,.817,.137,.037,.103),m(11289108,.006,[v-.106,b-.052,.869],[v,b-.058,.931],[v+.106,b-.052,.869]);for(let A of[-1,1])p(13128213,v+.042*A,b+.02,.854,.01,.004,.014);p(r,v,b+.192,.571,.149,.095,.154),f(new tn(.131,.137,.05,30),1191520,v,b+.165,.596),p(16763704,v,b+.165,.737,.027,.027,.006)}for(let A of[-1,1]){p(r,v+A*.135,b+.031,.71,.043,.051,.045),p(a,v+A*.15,b+.032,.727,.034,.042,.037),p(r,v+A*.16,b+.048,.757,.011,.011,.011),p(T?16742035:16751175,v+A*.155,b-.033,.69,.031,.023,.034),p(h,A*.742,.153,-.125,.19,.149,.35,.27);for(let R=0;R<3;R++)p(R===1?h:d,A*(.834+R*.019),.199-.041*R,-.058-.078*R,.091,.065,.185,.32)}p(h,0,.21,-.71,.155,.16,.28,.62)}if(o===3||o===4){let T=o===3,v=T?-1:1,b=v*.52;p(h,b,.325,.435,.169,.237,.179,-.34),p(h,b,.5,.559,.213,.171,.221),p(T?d:14280313,b,.429,.65,.174,.095,.148),m(u,.007,[b-.088,.473,.757],[b,.445,.797],[b+.088,.473,.757]);for(let A of[-1,1]){let R=b+A*.139;p(r,R,.539,.685,.06,.064,.046),p(a,R,.539,.719,.047,.05,.033),p(r,R-.011,.556,.747,.012,.014,.007),p(d,b+A*.16,.481,.675,.029,.017,.025);for(let P of[-1,1]){let I=new It(1,20,12).scale(.15,.081,.271).rotateY(-A*P*.69);f(I,T?d:h,.803*A,.093,.24*P)}T&&p(d,A*.109,.296,-.825,.103,.19,.088,.63)}if(T)p(d,b,.658,.495,.04,.088,.124,-.43);else{for(let A=-1;A<2;A++)p(u,b+A*.058,.663-.009*Math.abs(A),.55,.026,.008,.036);p(d,0,.187,-.734,.105,.094,.242,.54)}}let E=new fe;for(let[T,v]of[["position",t],["normal",n],["color",i]])E.setAttribute(T,new ee(v,3));return E.setIndex(s),e.add(new Ae(E,new _t({vertexColors:!0,shininess:51,specular:9672871}))),e}function To(o,e,t,n){let i=document.createElement("div");Object.assign(i.style,{position:"absolute",top:"var(--sea-top,16px)",right:"var(--sea-right,16px)",pointerEvents:"auto",zIndex:"3"}),o.append(i);let s=i.attachShadow({mode:"open"}),r=new CSSStyleSheet;r.replaceSync(`
 :host{font:500 14px/1.35 system-ui;color:#f2f7ff;color-scheme:dark;--mint:#baffdb}
 button,select{cursor:pointer;font:inherit;color:inherit;background:#101b28ec;border:1px solid #ffffff47;border-radius:20px;padding:8px 14px;min-height:38px}
 button:hover,select:hover,header button[aria-expanded=true]{border-color:var(--mint);color:var(--mint)}
 :focus-visible{outline:2px solid var(--mint);outline-offset:2px}
 section{margin-top:7px;background:#07101ff5;border:1px solid #d5faff3b;box-shadow:0 12px 40px #02122536;border-radius:18px;padding:14px;width:min(282px,72vw);max-height:min(100dvh - 248px,580px);overflow:auto;overscroll-behavior:contain}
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
 input:disabled{cursor:default}
 small{display:block;color:#b8c5d5;font-size:12px;margin:4px 2px 6px}
 [hidden]{display:none}
 `),s.adoptedStyleSheets=[r];let a=(v,b,A="")=>{let R=document.createElement(v);return R.textContent=A,b.appendChild(R),R},c=a("header",s),l=a("button",c,"Sea  \u224B"),h=a("section",s);h.id="sea-panel",h.setAttribute("aria-label","Sea conditions"),l.setAttribute("aria-controls",h.id),l.setAttribute("aria-label","Sea conditions");function u(v){h.hidden=!v,l.setAttribute("aria-expanded",String(v)),v&&(h.scrollTop=0)}u(!1),l.onclick=()=>u(h.hidden),i.onkeydown=v=>{v.key==="Escape"&&!h.hidden&&(u(!1),l.focus(),v.stopPropagation())};let d=v=>{!h.hidden&&!v.composedPath().includes(i)&&u(!1)};document.addEventListener("pointerdown",d,!0),document.addEventListener("focusin",d,!0);let f=a("nav",h);f.setAttribute("aria-label","Choose weather");let p=a("button",f,"\u2039"),m=a("select",f),g=a("button",f,"\u203A");p.setAttribute("aria-label","Previous sea preset"),g.setAttribute("aria-label","Next sea preset"),m.setAttribute("aria-label","Ocean setting");for(let[v,[b]]of Object.entries(e))a("option",m,b).value=v;m.onchange=()=>t({preset:m.value});function x(v){let b=m.options.length;t({preset:m.options[(m.selectedIndex+v+b)%b].value})}p.onclick=()=>x(-1),g.onclick=()=>x(1);let w=a("footer",h),M=a("button",w),_=a("button",w);M.onclick=()=>n("pause",0),a("button",w,"Center view").onclick=()=>n("home",0),a("button",w,"Reset sea").onclick=()=>n("reset",0);let S=[["cover","Cloud cover",0,1,.01],["volume","Cloud depth",0,1,.01],["cirrus","Cirrus",0,2,.02],["drift","Cloud drift",0,4,.1],["sun","Sun elevation",-67.5,85,.1],["azimuth","Sun direction",-180,180,.1],["mist","Mist",0,5,.02],["ev","Exposure",-3,3,.01],["wind","Wind speed",1,18,.1],["direction","Wind angle",-180,180,1],["fetch","Wind fetch",1,350,1],["height","Wave height",0,2,.01],["swell","Swell",0,3,.01],["chop","Choppiness",0,1.4,.01],["whitecaps","Foam",0,1,.01],["crests","Breaking crests",0,2,.01],["ripples","Ripples",0,2,.01],["depth","Water depth",0,1,.01],["light","Seabed light",0,3,.01],["sparkle","Glints",0,2,.01]],C=["Clouds","Sky and light","Wind and waves","Water surface"].map((v,b)=>{let A=a("details",h);return a("summary",A,v),A.open=b===0,A.name="ocean",A}),E=S.map(([v,b,A,R,P],I)=>{let L=C[I<4?0:I<8?1:I<14?2:3],U=a("label",L,b),F=a("output",U),O=a("input",U);return O.setAttribute("aria-label",b),O.type="range",O.min=String(A),O.max=String(R),O.step=String(P),O.oninput=()=>n(v,+O.value),{key:v,out:F,input:O}}),T=a("small",C[0],"Choose High in Settings to adjust cloud depth, cirrus and drift.");return{dispose(){document.removeEventListener("pointerdown",d,!0),document.removeEventListener("focusin",d,!0)},sync(v,b,A){i.hidden=v.controls===!1,i.hidden&&u(!1),m.value=v.preset,T.hidden=!v.eco,M.hidden=_.hidden=!!v.hostQuality,M.textContent=A||v.reduced?"Play":"Pause",_.textContent=v.eco?"ECO":"High",_.onclick=()=>t({eco:!v.eco});for(let{key:R,input:P,out:I}of E)P.disabled=!!v.eco&&["volume","cirrus","drift"].includes(R),P.value=String(b[R]),I.textContent=P.value+(["sun","direction","azimuth"].includes(R)?"\xB0":R==="wind"?" m/s":R==="swell"?" m":R==="fetch"?" km":"")}}}function Ix(o,e={}){let t={controls:!0,preset:"lagoon",reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,...e},n=to(),i=n.domElement,s=new Cn,r=new Fn(64,1,.045,4e4),a=document.createElement("div");Object.assign(a.style,{position:"absolute",inset:"0",overflow:"hidden",pointerEvents:"none"}),o.append(a),a.append(i),i.tabIndex=0,i.setAttribute("aria-label","Open Sea. "+qr),Object.assign(i.style,{width:"100%",height:"100%",touchAction:"none",cursor:"grab",pointerEvents:"auto",display:"block"});let c=new pe(0,0,0,0),l=new ns({rollingSea:!0}),h=mo(l,c),d=l.object.children[0].material,f=d.uniforms,p=l.object.children[1].material,m=new B;d.uniforms.cloudMotion={value:m},p.fragmentShader=br+p.fragmentShader.replace("finishColor(mix(ordinary,cloudSky(d,clouds),weight()));",`
 vec3 skyBase=mix(ordinary,cloudSky(d,clouds),weight());
 if(cloudMotion.x>.001){
   vec4 cc=weatherMap(d);
   float dark=night();
   vec3 tint=mix(vec3(1.),vec3(.09,.136,.19),sea.y*sea.y);
   tint=mix(tint,vec3(.013,.023,.049),dark);
   vec3 bank=4.*cc.rgb*tint;
   float scatter=pow(1.-sea.y,3.)*cc.a;
   bank+=beam*scatter*(exp(-44.*gap)+5.*(1.-smoothstep(.006,.0075,gap)));
   skyBase=mix(skyBase,bank,cloudMotion.x*smoothstep(.002,.17,d.y));
 }
 finishColor(skyBase);`),d.fragmentShader=br+d.fragmentShader.replace("col=mix(col,water,wSea);",`
 if(cloudMotion.x>.001&&R.y>.015){
   vec3 cloudLight=4.*weatherMap(R).rgb;
   water+=cloudLight*cloudMotion.x*(1.-sea.y)*(1.-night())*(.015+.072*roughF)*smoothstep(.015,.42,R.y);
 }
 col=mix(col,water,wSea);`);let g="",x=0,w=new Float32Array;function M(){if(!R||t.eco||G.volume===0){m.x=0;return}let D=[G.sun,G.azimuth,G.cover,G.cirrus,G.mist].join();D!==g&&(n.weather(f.sun.value,.42+.4*G.cover,G.cirrus,G.mist),g=D),m.x=G.volume}let _=_o(d),S=new Lt(16775935,8829646,1.85),C=new Dt(16773598,2);s.add(l.object,S,C);let E=new Map,T=new Set,v=new Set,b=[0,1,2,3,4].map(D=>{let z=new Ue,J=wo(D);return J.position.y=.055,z.add(J),s.add(z),{g:z,body:J,sim:new rs}}),A=0,R=!0,P=0,I=0,L=0,U=0,F=0,O=0,X=!1,V=!0,oe=90,le=0,ce=0,ne=t.watching?1:0,xe=0,et=t.raised?1:0,tt=NaN,nt=NaN,it=NaN,st=0,Ce=[],G={},Vn=0;function Nr(){let D=Ce.some(z=>v.has(z))?"missing":Ce.some(z=>T.has(z))?"loading":"ready";t.onFriends?.(D)}function cs(){Ce=(t.animals||[]).filter(z=>ls.includes(z)).filter((z,J,Pe)=>Pe.indexOf(z)===J);for(let z of E.values())z.root.removeFromParent();for(let z of b)z.body.userData.rider=null;let D=0;for(let z of Ce){let J=z==="frog"?0:++D,Pe=E.get(z);Pe?(b[J].g.add(Pe.root),b[J].body.userData.rider=Pe.root,Pe.root.position.set(J?0:Math.min(.301,r.aspect*.287),J?.83:.292,J?-.18:-.695),Pe.root.rotation.y=J?0:-.51):!T.has(z)&&!v.has(z)&&t.resource&&(T.add(z),bo(z,t.resource).then(wt=>{if(!R){Gn(wt.root);return}T.delete(z),E.set(z,wt),cs(),rt(0)},()=>{R&&(T.delete(z),v.add(z),Nr())}).catch(wt=>{R&&t.onError?.(wt)}))}b.forEach(({g:z},J)=>z.visible=J<=D),i.dataset.riders=Ce.filter(z=>E.has(z)).join(","),Nr()}let Ft={...go,sunset:["Last light",on]};(!t.preset||!Object.hasOwn(Ft,t.preset))&&(t.preset="lagoon"),t.onPresets?.(Object.entries(Ft).map(([D,[z]])=>[D,z]));function Hn(D=!1){if(D){le=0;let J=Ft[t.preset]||Ft.lagoon,{eco:Pe,rollingSea:wt,...Xn}=Rr;G={...Xn,volume:t.preset==="sunset"?0:1,cirrus:1,drift:1,depth:1,cover:0,sparkle:1,light:1,ev:on.ev,frame:0,...J[1]},l.tune(G);let dn=G.frame/60;l.update(dn-Vn,r),Vn=dn}l.setSettings({...G,rollingSea:!0,eco:!!t.eco}),w=f.wave.value.slice();let z=t.preset!=="sunset"||G.sun>3.4||G.sun<-.8||G.cover>0||G.depth<1||G.sparkle!==1;h.set(G.depth,G.cover,G.light,z?G.sparkle:-1),V=!0,clearTimeout(x),D||t.eco||!g||G.volume===0?M():x=window.setTimeout(()=>{R&&(M(),rt(0))},170)}function rt(D){if(!R)return;P+=D,Vn+=D,m.y=90*Math.sin(P*.009*G.drift),l.update(D,r);let z=Math.min(1,r.aspect/1.35),J=t.gathered?1:0;t.reduced?ce=J:ce+=Y.clamp(J-ce,-D/4.7,D/4.2),ne=t.reduced?+!!t.watching:Y.damp(ne,+!!t.watching,2.6,D);let Pe=t.gathered&&t.calm!==!1?1:0;xe=t.reduced?Pe:Y.damp(xe,Pe,1.35,D);let wt=1-(.65+.19*f.rolling.value)*Y.smootherstep(xe,0,1);for(let Z=3;Z<w.length;Z+=4)f.wave.value[Z]=w[Z]*(w[Z-1]<2.52?wt:1);let Xn=67+(1-z)*15;et=t.reduced?+!!t.raised:Y.damp(et,+!!t.raised,4,D);let dn=.36+.105*et+.075*Y.smoothstep(1.75-r.aspect,0,.55)+(h.w<0?.024:0),Eo=.916+8.7*Math.tan(dn+.11),kr=Math.min(1,r.aspect*Math.tan(Xn*Math.PI/360)/.92);_.begin(P);for(let Z=0;Z<b.length;Z++){let{sim:j,g:fn}=b[Z];if(!fn.visible)continue;let ke=Z%2?-1:1,Ie=Z>2,ot=Y.smootherstep(ce,(Z-1)*.045,.86+Z*.035),Po=Math.min(1,r.aspect/1.49),Io=Ie?1.24+ne*1.65:1.5+ne*.47,Lo=Ie?2.85:1.105,Do=Z?ke*Y.lerp(Io,Lo,ot)+(.145-.102*ot)*Math.cos(P*.42+Z):0,No=Ie?3.42+(1-Po)*.5:1.87,Uo=-4.97+(Z?-Y.lerp(Ie?5.65:3.23,No,ot)/Math.max(.43,z)+(.17-.114*ot)*Math.sin(P*.52+2*Z):0);if(j.step(f,fn,Do,Uo,Z?-ke*((Ie?.19:.36)+ot*.24):0,P,V?0:D),Z&&ot>0){let Ot=b[0].sim.pos,Bt=Ot.z-j.pos.z-.89*j.normal.z-.096,qn=ke*(j.pos.x-Ot.x+.89*j.normal.x)+(Ie?.09:.062),zt=Y.smoothstep(1.7-r.aspect,0,.32),pn=kr*(Ie?.91-.047*zt:.77-.009*zt),kt=kr*((Ie?.087:.103)-zt*.065),Fo=pn*Bt,Hr=Math.max(.06,kt*Bt),Wr=qn-Fo;if(j.pos.x+=ke*ot*(Hr*Math.tanh(Wr/Hr)-Wr),!Ie&&b[2].g.visible){let Xr=Math.max(0,.97-ke*(j.pos.x-Ot.x))*ot;j.pos.x+=ke*Xr,j.pos.z-=Xr/pn}}for(let Ot=0;Ot<3;Ot++)for(let Bt=0;Bt<Z;Bt++){let qn=b[Bt].sim.pos,zt=j.pos.x-qn.x,pn=j.pos.z-qn.z,kt=Math.hypot(zt,pn);kt<1.94&&kt>0&&(j.pos.x+=zt*(1.94/kt-1),j.pos.z+=pn*(1.94/kt-1))}fn.position.copy(j.pos),_.emit(Z,j.pos,V?0:D)}for(let Z of Ce){let j=E.get(Z);if(!j)continue;let fn=b.find((ke,Ie)=>Ie>0&&ke.g.visible&&ke.g!==j.root.parent);yo(j,ls.indexOf(Z),b[0].sim.pos,fn?.g,P,ce,Eo)}let ds=b[0].sim,Gr=Y.lerp(.19,.055,ne)*(1-.75*xe);r.position.copy(ds.pos),r.position.y+=.916;let Ro=Y.lerp(-.302,dn,ne);r.rotation.set(Y.clamp(Ro+F-Gr*ds.normal.z,-1.47,1.46),U,-Gr*ds.normal.x,"YXZ"),r.fov=Y.clamp(Xn+O,36,95),(U!==tt||F!==nt||r.fov!==it||i.height!==st)&&(tt=U,nt=F,it=r.fov,st=i.height,t.onLook?.(Math.atan2(Math.sin(U),Math.cos(U)),F,r.fov,!!O)),r.updateProjectionMatrix();let at=f.sun.value,fs=Y.smoothstep(at.y,-.3,.15);if(h.w<0){le=t.reduced?oe:Math.min(oe,le+D);let Z=Y.degToRad(G.azimuth),j=Y.degToRad(G.sun)*.5*(1-le/oe)**2;c.set(Math.sin(Z)*Math.cos(j),Math.sin(j),-Math.cos(Z)*Math.cos(j),.088)}else c.w=0;let Co=h.w<0?0:Math.max(G.cover,Y.smoothstep(at.y,.06,.3),1-Y.smoothstep(at.y,-.3,-.016)),ps=Y.lerp(l.exposureFor(r)*2**(G.ev+1.65*Y.smoothstep(G.sun,5,32)),2**G.ev,Co);n.toneMappingExposure=ps,l.setExposureHint(ps),C.position.set(at.x,Math.abs(at.y)+.38,at.z);let Vr=(.23+.77*fs)*2**G.ev/ps;C.intensity=Vr*(3.25-2.45*G.cover),S.intensity=Vr*(1.73+.24*G.cover),C.color.set(fs<.5?8043740:at.y<.2?16755810:16774371),S.color.set(fs<.5?7838693:at.y<.2?16763834:15135999),n.render(s,r),A++,V=!1}function hs(){let D=Math.max(1,o.clientWidth),z=Math.max(1,o.clientHeight),J=Math.min(devicePixelRatio,Math.sqrt((t.eco?921600:2073600)/(D*z)),2);r.aspect=D/z,n.setSize(Math.round(D*J),Math.round(z*J)),rt(0)}function Ur(D){L=0,!(!R||X||t.reduced||document.hidden)&&((!I||D-I>=(t.eco?31:14))&&(rt(I?Math.min(.075,(D-I)/1e3):0),I=D),L=requestAnimationFrame(Ur))}function un(){cancelAnimationFrame(L),I=0,!X&&!t.reduced&&R&&!document.hidden&&(L=requestAnimationFrame(Ur))}function Fr(D){if(!R||D.preset!==void 0&&!Object.hasOwn(Ft,D.preset))return;let z=t.eco!==D.eco&&D.eco!==void 0,J=D.preset!==void 0&&D.preset!==t.preset;(D.center!==void 0||D.watching!==void 0&&D.watching!==t.watching)&&(U=F=O=0),Object.assign(t,D),(J||z)&&Hn(J),J&&t.onPreset?.(t.preset),D.retry!==void 0&&v.clear(),(D.animals||D.resource||D.retry!==void 0)&&cs(),Wn.sync(t,G,X),hs(),un()}function us(){U=F=O=0,rt(0)}let Wn=To(a,Ft,Fr,(D,z)=>{D==="home"?us():D==="reset"?(Hn(!0),us()):D==="pause"?(X=!X,t.reduced=!1,un()):(G[D]=z,Hn(),rt(0)),Wn.sync(t,G,X)});function Ao(D,z){U+=D,F=Y.clamp(F+z,-1.26,1.57),rt(0)}function Or(D){O=Y.clamp(O+(D-1)*r.fov,-28,20),rt(0)}$r(i,Ao,Or,us);let Br=new ResizeObserver(hs);function zr(){if(R){R=!1,clearTimeout(x),Br.disconnect(),cancelAnimationFrame(L),document.removeEventListener("visibilitychange",un);for(let D of E.values())Gn(D.root);Wn.dispose(),E.clear(),l.dispose(),Gn(s),n.dispose(),a.remove()}}try{cs(),Hn(!0),Wn.sync(t,G,X),hs(),Br.observe(o),un(),document.addEventListener("visibilitychange",un)}catch(D){throw zr(),D}return{canvas:i,set:Fr,zoomBy:Or,dispose:zr,inspect:()=>({frameCount:A,time:Vn,approach:ce,calmMix:xe,sight:Ce.map(D=>E.has(D)?So(E.get(D),b[0].sim.pos):null),draws:n.info.render.calls,triangles:n.info.render.triangles,resources:{...n.info.memory},boats:b.filter(D=>D.g.visible).map(({sim:D})=>[...D.pos.toArray(),...D.normal.toArray(),D.error]),view:r.rotation.toArray(),state:{...G}})}}export{Ix as mountOcean};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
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
