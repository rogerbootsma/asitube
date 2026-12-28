// Soft clouds that lie in the way of the house, so it really flies through
// them. The same few lines run in the sky and in every material of the house:
// each pixel knows how far it is, so mist lies in front of, around and behind
// things exactly, without an extra picture of depths.
export const bankGLSL=`
uniform highp sampler3D bankNoise;uniform vec4 banks[4],bankWay[4];uniform vec3 bankLamp,bankSun,bankSky;uniform vec4 bankMore; // steps, time, how thick per km, dice
// The bubble it lives in, pushed out of shape so that no edge is round.
float bankAt(vec3 p,int k,int fine){
 vec3 w=p+bankWay[k].xyz;w.x+=bankMore.y*.010;
 vec4 a=textureLod(bankNoise,w/2.3,1.);vec3 q=(p+(vec3(a.b,a.g,a.r)-vec3(.54,.62,.62))*vec3(.9,.42,.9)*banks[k].w)/(banks[k].w*vec3(1.05,.50,.80));
 float e=1.-dot(q,q);if(e<=0.)return 0.;
 vec4 b=textureLod(bankNoise,w/.92+vec3(0.,-bankMore.y*.004,0.),0.);float n=1.5*(b.b-.55)+.55*(b.r-.66);
 if(fine>0){vec4 c=textureLod(bankNoise,w.zxy/.27+vec3(b.a*.05,bankMore.y*.012,0.),0.);n+=.62*(c.b-.53)+.28*(c.r-.66);if(fine>1)n+=.34*(textureLod(bankNoise,w.yzx/.083+c.b*.10,0.).b-.53);}
 // Thick where it is deep, thin and torn at the rim.
 float r=smoothstep(.0,.50,e*.92+n*(1.75-.5*e)-.24);// Thin along the lane of the house, so that it is never lost in white.
 vec3 h=p+banks[k].xyz;float lane=length(h.yz*vec2(1.25,1.))+(a.b-.54)*.22;
 return r*(.30+.70*r)*smoothstep(0.,.30,e)*bankWay[k].w*mix(.10,1.,smoothstep(.06,.34,lane));
}
float bankSpread=.55,bankFar=2.; // how far the steps are scattered · the mean distance of what was seen
// ro and d in km, with the house in the middle. rgb: light, a: what comes through.
vec4 bankOver(vec3 ro,vec3 d,float far,float dice){
 vec3 sum=vec3(0.);float T=1.;dice=.5+(fract(dice+bankMore.w)-.5)*bankSpread;float weight=0.,where_=0.;
 for(int k=0;k<4;k++){
   if(banks[k].w<=0.||T<.02)break;
   vec3 s=1./(banks[k].w*vec3(1.40,.74,1.15)),o=(ro-banks[k].xyz)*s,v=d*s;float a=dot(v,v),b=dot(o,v),c=dot(o,o)-1.,h=b*b-a*c;if(h<=0.)continue;
   h=sqrt(h);float t0=max(0.,(-b-h)/a),t1=min(far,(-b+h)/a);if(t1<=t0)continue;
   // On the house the way through the mist is short, so a few steps will do.
   float len=t1-t0;int n=min(int(bankMore.x),3+int(len*34.));float mu=dot(d,bankLamp),was=0.,x=0.;bool lit=false;
   float ph=.30+.62*pow(max(0.,mu),5.)+.14*mu*mu;
   // Short steps where the ray comes in, longer ones deeper inside.
   for(int i=0;i<n;i++){
     float u=(float(i)+dice)/float(n),next=(float(i)+1.)/float(n);next=next*(.35+.65*next);float ds=(next-was)*len;was=next;
     vec3 p=ro+d*(t0+len*u*(.35+.65*u))-banks[k].xyz;float r=bankAt(p,k,2);if(r<.004)continue;
     if(!lit||(i&1)==0){lit=true;x=(bankAt(p+bankLamp*.030,k,1)*.055+bankAt(p+bankLamp*.12,k,0)*.15+.02*r)*bankMore.z*2.1;}
     // Light bounces on inside, so the shaded side is grey-blue and never dark.
     vec3 l=bankSun*(ph*1.25*exp(-x)+.36*exp(-x*.36)+.13*exp(-x*.09))+bankSky*(.36+.70*smoothstep(-.35,.40,p.y/banks[k].w));
     float w=1.-exp(-r*bankMore.z*ds);sum+=T*w*l;weight+=T*w;where_+=T*w*(t0+len*u*(.35+.65*u));T*=1.-w;if(T<.02)break;
   }
 }
 if(weight>.001)bankFar=where_/weight;
 return vec4(sum,T);
}`
// For the sky they have a picture of their own, half as wide and high. Many
// frames are averaged there, each with its steps in other places, so no dots stay.
export const bankF=bankGLSL+`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;uniform vec3 bankEye;uniform mat3 aim;uniform vec4 lens;uniform vec2 lensSize;
void main(){
 vec2 n=gl_FragCoord.xy/lensSize*2.-1.;vec3 d=normalize(aim*vec3(n*lens.xy+lens.zw,-1.));bankSpread=1.;
 o=bankOver(bankEye,d,1e3,fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))));f=vec4(bankFar,0.,0.,1.);
}`
export type Bank={x:number,y:number,z:number,r:number,way:number[]}
// One every few kilometres, never twice the same, some a little beside or below.
export function banks(seed:number){
 const random=(n:number,k:number)=>{let v=Math.imul(n|0,1597334677)^Math.imul(k+seed*13,1812015801);v=Math.imul(v^v>>>16,1246822519);v=Math.imul(v^v>>>13,1266489917);return((v^v>>>16)>>>0)/4294967296}
 const APART=1.75
 return {
   // Those around the house now, nearest to the eye first. at: how far it has flown, km.
   near(at:number,eye:number[],much:number):{banks:Float32Array,way:Float32Array,many:number,shade:number}{
     const out:(Bank&{d:number,fade:number})[]=[],first=Math.floor((at-2.2)/APART),last=Math.ceil((at+5)/APART)
     let shade=1
     for(let n=first;n<=last;n++){
       if(random(n,1)>much)continue
       const r=.30+.42*random(n,2),x=(n+.15+.7*random(n,3))*APART-at,z=(random(n,4)-.5)*.70,y=(random(n,5)-.55)*.30
       if(x<-2.1||x>4.6)continue
       out.push({x,y,z,r,way:[random(n,6)*9+x+at,random(n,7)*9,random(n,8)*9],d:Math.hypot(x-eye[0],y-eye[1],z-eye[2]),fade:Math.min(1,(4.6-x)/1.1,(x+2.1)/.5)})
       const e=1-(x/r/1.35)**2-(y/r/.6)**2-(z/r)**2;if(e>0)shade*=1-.45*Math.min(1,e*1.6)
     }
     out.sort((a,b)=>a.d-b.d);const list=new Float32Array(16),way=new Float32Array(16)
     out.slice(0,4).forEach((b,i)=>{list.set([b.x,b.y,b.z,b.r],i*4);way.set([b.way[0],b.way[1],b.way[2],Math.max(0,b.fade)],i*4)})
     return {banks:list,way,many:Math.min(4,out.length),shade}
   }
 }
}
