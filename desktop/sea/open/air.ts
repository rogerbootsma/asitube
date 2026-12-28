// Air full of rain. One pass over the picture, nothing stored.
// Close by the drops are drawn one by one (fallVS in water.ts). Behind those come streaks on
// four rings around you, at 6 to 60 m, and behind those single drops can't be told apart:
// there rain is a veil that thickens with distance until the horizon is gone. Its density
// differs from place to place and moves with the wind, which gives the sheets and walls.
import {common,optics} from './water'
import {lookup} from './sky'
export const airFS=common+lookup+optics+`
in vec3 dir;out vec4 o;uniform sampler2D sceneMap,laceMap;uniform vec2 screen,lens;uniform vec4 blow;uniform float rain,time,flash,windSpeed;
void main(){
 vec3 d=normalize(dir);float flat_=max(.02,length(d.xz)),tilt=d.y/flat_,az=atan(d.x,d.z)/6.2831853+.5;
 // How far you see: a float, the sea, or the ceiling the rain falls from.
 float solid=textureLod(sceneMap,gl_FragCoord.xy/screen,0.).a,sea=d.y<-.0005?max(.3,eye.y)/-d.y:1e5,end=min(solid>900.?1e5:solid,sea);
 float reach=min(min(end,62./max(d.y,.004)),6000.),wet=0.,from=0.,thickest=0.;
 vec2 along=blow.xy,face=d.xz/flat_;float lean=dot(along,vec2(face.y,-face.x))*min(.9,windSpeed*.035);
 // The veil, in four stretches. Each looks up how hard it rains over there.
 for(int i=0;i<4;i++){
   float to=i==0?70.:i==1?260.:i==2?900.:6000.,b=min(to,reach);if(b<=from)break;
   float mid=i==0?45.:i==1?170.:i==2?560.:1700.,size=mid*2.1;
   vec2 q=eye.xz+face*mid-along*(windSpeed*1.4*time+tilt*mid*.35);
   float n=texture(laceMap,q/size+float(i)*.37).z*.68+texture(laceMap,q.yx/size*2.3+.2).z*.32;
   float sheet=smoothstep(.33,.66,n);wet+=(b-from)*mix(.10+.35*rain*rain,2.1,sheet);thickest+=sheet*(i==0?.15:i==1?.30:i==2?.35:.20)*smoothstep(0.,1.,(b-from)/(to-from));from=to;
 }
 // Fine texture of falling water in the distance, seamless all the way round.
 float fall=textureLod(laceMap,vec2(az*23.+tilt*lean*3.6,tilt*.33+time*.16),1.).z+textureLod(laceMap,vec2(az*61.+tilt*lean*9.7,tilt*.52+time*.31),1.).z;
 float beta=.024*exp((rain-1.)*5.2)*smoothstep(0.,.12,rain);
 float grain=smoothstep(.65,1.35,fall),veil=(1.-exp(-beta*wet))*(.80+.17*rain);
 // Far out the splashes themselves lie over the water as a pale haze.
 if(sea<solid)veil=1.-(1.-veil)*(1.-.42*rain*rain*rain*smoothstep(5.,60.,sea));
 // Streaks on rings around you.
 float px=2.*lens.y/screen.y,streak=0.;
 for(int j=0;j<4;j++){
   float r=j==0?6.5:j==1?13.:j==2?27.:58.;if(end<r*length(vec2(1.,tilt)))break;
   float h=tilt*r,wide=.085+.0035*r,N=floor(6.2831853*r/wide),L=1.15+.012*r,u=az*N-h*lean*N/(6.2831853*r)+float(j)*.37,c=floor(u);
   float cm=mod(c,N),k=hash(vec2(cm,float(j)*7.1+2.)),v=(h+(6.6+3.2*k)*time)/L+k*17.;
   vec2 id=vec2(cm,mod(floor(v),4096.));float a=hash(id+float(j)*31.7);if(a>rain*.95)continue;
   vec2 e=hash2(id*1.31+float(j));
   // One frame of a camera: a drop draws a line as long as it falls in that time.
   float half_=.0011+.0012*e.y*e.y,blur=max(half_,px*r*.55),x=abs(fract(u)-.2-.6*e.x)*wide,y=(fract(v)-.5)*L,len=.10+.09*k;
   streak+=smoothstep(blur*1.6,0.,x)*min(1.,half_/blur*(3.+1.4*rain))*smoothstep(len,len*.4,abs(y))*(.5+.5*e.y);
 }
 streak=min(.62,streak*.85)*smoothstep(3.2,1.2,abs(tilt));
 // Rain is as bright as the sky that shines on it from all sides.
 vec3 tone=domeSoft(normalize(vec3(d.x,.16,d.z)),.22).rgb*.58+domeSoft(vec3(0.,1.,0.),.9).rgb*.42;
 // Light that has bounced through a lot of water loses its colour. Where it pours, less gets through.
 float grey=dot(tone,vec3(.3,.55,.15));tone=mix(vec3(grey)*vec3(.96,1.,1.05),tone,.55);
 float away_=smoothstep(60.,500.,end);tone*=mix(1.,mix(1.22,.62,smoothstep(.05,.80,thickest))*(.92+.16*grain),away_)*mix(1.,.86+.22*exp(-max(0.,d.y)*5.),away_);
 tone+=lampColor*max(0.,lamp.y)*.012*(1.+3.*pow(max(0.,dot(d,lamp)),6.))+flash*vec3(.10,.11,.14);
 vec3 bead=domeSoft(vec3(-d.x*.4,.8,-d.z*.4),.9).rgb*1.45+flash*.3;
 bead=max(bead,tone*1.42);
 float through=(1.-veil)*(1.-streak);
 o=vec4(tone*veil+bead*streak*(1.-veil),1.-through);
}`
