// The night: a galaxy, the stars in front of it and a moon, all from formulas. The two costly pictures (the
// glow of the galaxy, the face of the moon) are painted once by the graphics card; the stars are worked out
// for every pixel, so they stay points at any size of the screen.
import {life} from './life'
import type {Graphics} from './gl'
import {cover,type Tex} from './gl'
const noise=`
uint mixed(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return n^(n>>16u);}
vec3 dice(ivec3 c){uint n=mixed(uvec3(c+4096));return vec3(uvec3(n,n>>10u,n>>20u)&1023u)/1023.;}
float soft(vec3 p){ivec3 c=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float s=0.;
 for(int i=0;i<8;i++){ivec3 q=ivec3(i&1,(i>>1)&1,i>>2);vec3 g=dice(c+q)*2.-1.,w=mix(1.-u,u,vec3(q));s+=dot(g,f-vec3(q))*w.x*w.y*w.z;}return s;}
float heap(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*soft(p);p=p.yzx*2.03+vec3(3.1,1.7,5.3);a*=.53;}return s;}
float torn(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*(1.-2.*abs(soft(p)));p=p.zxy*2.07+vec3(1.3,4.1,2.2);a*=.55;}return s;}
`
// Where the galaxy lies: from its heart, low over the sea on the left, it climbs to the right over your head.
const across=`
const vec3 HEART=vec3(-0.41554,0.29552,-0.86023),POLE=vec3(-0.66297,0.54910,0.50889);
vec2 galactic(vec3 d){vec3 side=cross(POLE,HEART);return vec2(atan(dot(d,side),dot(d,HEART)),asin(clamp(dot(d,POLE),-1.,1.)));}
`
const galaxyFS=noise+across+`
uniform vec2 size;out vec4 o;
// A cloud of gas lit by the stars it was born with: blue-green oxygen where it is hot, rose hydrogen
// around it, gold at the rim, torn open on one side, cut by dark dust, bright threads where fronts meet.
vec3 nebula(vec3 d,vec3 at,float R,float seed,float veil,vec3 inner,vec3 outer,vec3 rim,float strength){
 at=normalize(at);vec3 q=(d-at)/R,u=normalize(cross(at,sin(seed*vec3(3.1,5.7,2.3)))),v=cross(at,u);if(dot(q,q)>9.)return vec3(0.);
 q-=u*dot(q,u)*.52;float r=length(q);
 vec3 p=q*.95+seed*7.31,w=vec3(heap(p,5),heap(p+11.3,5),heap(p+23.7,5));
 float n=heap(p*1.35+w*2.1,8),fine=torn(p*1.5+w*2.3+3.,8),dust=torn(p*.95+w*1.7+17.,8),e=r+1.75*w.x+1.15*n,side=smoothstep(-.75,.65,dot(q,v)+2.6*w.z);
 float body=smoothstep(1.35,-.1,e),hot=smoothstep(.75,-.25,e+.5*w.y),front=exp(-(e-.55)*(e-.55)*9.)*side,thread=pow(clamp((fine-.72)*4.4,0.,1.),1.8);
 vec3 c=inner*hot*(.42+1.1*max(0.,n+.12))+outer*(front*.55+body*.30)*max(.12,.7+1.9*n)+rim*exp(-(e-.92)*(e-.92)*22.)*side*.32;
 c*=mix(.62+1.5*thread*side,2.6*thread,veil);
 return c*exp(-max(0.,dust-.79)*vec3(10.,13.,16.)*smoothstep(1.5,.2,e))*strength*smoothstep(2.4,1.2,r);
}
void main(){
 vec2 uv=gl_FragCoord.xy/size;float a=(uv.x-.5)*6.2831853,e=uv.y*1.57079633;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));
 vec3 w=vec3(heap(d*2.1+7.,4),heap(d*2.1+19.,4),heap(d*2.1+31.,4));vec2 g=galactic(d);float l=g.x,b=g.y+.10*w.x+.035*sin(l*2.3+1.);
 // Light of stars too far away to be seen one by one.
 float far=exp(-l*l*.62),core=exp(-l*l/.13-b*b/.030),thick=.085+.085*exp(-l*l*3.);
 float disc=exp(-abs(b)/thick)*(.30+.95*far),veil=exp(-abs(b)/.42)*.075*(.5+far);
 float clouds=heap(d*5.3+w*1.4,7),knots=heap(d*13.+w*2.,6);
 disc*=clamp(.62+1.9*clouds+.9*knots,.05,2.6);
 vec3 c=mix(vec3(.56,.68,1.),vec3(1.,.80,.56),clamp(far*.85+core*.5-abs(b)*1.2,0.,1.))*disc+vec3(1.,.74,.46)*core*(1.25+1.2*clouds)+vec3(.50,.60,.95)*veil;
 // Dust: a dark river along the middle that forks, with thin arms that reach out of the plane.
 float bend=.075*soft(d*3.1+4.)+.050*soft(d*8.3+2.)+.030*soft(d*19.+6.)+.018*soft(d*43.),river=exp(-pow((b+.012+bend)/(.026+.026*far+.020*soft(d*5.+1.)),2.)),fork=exp(-pow((b-.075*smoothstep(.0,.9,l)+.06*soft(d*4.+9.)+.04*soft(d*11.+3.)+.02*soft(d*31.))/.022,2.))*smoothstep(-.1,.25,l)*smoothstep(1.9,.9,l);
 float arms=torn(d*4.1+w*1.3+11.,7),fine=torn(d*11.+w*2.2+3.,6);
 float dust=max(0.,(river+.7*fork)*(.80+5.5*(arms-.80)+3.5*(fine-.80)))*1.05+exp(-abs(b)/.12)*smoothstep(.86,1.02,arms*.72+fine*.42)*1.3;
 c*=exp(-dust*vec3(1.55,2.15,3.0));
 // Clouds of hydrogen glow rose, a few of them blue, always near the plane.
 float h=smoothstep(.20,.46,heap(d*7.7+w*2.6+40.,6))*exp(-b*b/.012)*(.35+.8*far),k=smoothstep(.27,.50,heap(d*9.3+w+60.,6))*exp(-b*b/.022);
 c+=vec3(1.,.17,.28)*h*.62*(.5+1.2*max(0.,knots+.3))+vec3(.22,.48,1.)*k*.34;
 // Two small galaxies of their own.
 for(int i=0;i<2;i++){vec3 at=i==0?normalize(vec3(.72,.52,-.52)):normalize(vec3(-.10,.80,-.62)),q=d-at;float r=dot(q,q)*(i==0?210.:420.)+1.5*soft(d*17.+float(i)*8.);c+=vec3(.66,.74,1.)*exp(-max(0.,r))*(.24+.5*max(0.,heap(d*31.,5)+.12));}
 // Nebulae on every side, no two alike, so that there is something to find wherever you look.
 const vec3 ROSE=vec3(1.,.20,.27),TEAL=vec3(.16,.60,.66),GOLD=vec3(1.,.55,.24),BLUE=vec3(.24,.44,1.),PLUM=vec3(.55,.24,.82);
 c+=nebula(d,vec3(.80,.62,.50),.33,1.,0.,TEAL,ROSE,GOLD,.46)   // the great one, over the palms
   +nebula(d,vec3(-.90,.55,.12),.25,2.3,0.,BLUE,PLUM,ROSE,.40)
   +nebula(d,vec3(.05,.55,.95),.36,3.7,0.,PLUM,ROSE,GOLD,.34)
   +nebula(d,vec3(-.52,.86,.62),.30,4.4,1.,TEAL,ROSE,BLUE,.60)  // only threads: what an old explosion left
   +nebula(d,vec3(.82,.42,-.44),.15,5.2,0.,TEAL,BLUE,PLUM,.34)
   +nebula(d,vec3(-.62,.36,.80),.13,6.6,0.,GOLD,ROSE,ROSE,.34)
   +nebula(d,vec3(.40,.95,.05),.26,7.9,1.,BLUE,TEAL,PLUM,.46);
 // A breath of gas and dust over the whole sky.
 float mist=heap(d*1.9+w*1.1+70.,7),wisp=torn(d*2.7+w*1.6+90.,7);c+=(mix(vec3(.30,.42,1.),vec3(.95,.34,.44),smoothstep(-.12,.16,w.y))*max(0.,mist+.05)*.42+vec3(.42,.50,.85)*pow(max(0.,wisp-.74)*3.6,2.)*.10)*(.35+.65*smoothstep(.9,.1,abs(b)));
 // Square roots in bytes, with a grain that hides the steps.
 o=vec4(sqrt(max(vec3(0.),c)*.4),clamp(disc*exp(-dust*2.)+core*.8+veil,0.,1.))+(dice(ivec3(gl_FragCoord.xy,3)).xyzx-.5)/255.;
}`
// The near side of a moon: seas of old lava, craters in every size, bright rays around the youngest.
const moonFS=noise+`
uniform float size;out vec4 o;
float bowl(vec3 s,float n,float share,out float fresh){ // height of one size of crater
 vec3 p=s*n;ivec3 c=ivec3(floor(p));float h=0.;fresh=0.;
 for(int i=0;i<27;i++){ivec3 q=c+ivec3(i%3,(i/3)%3,i/9)-1;vec3 r=dice(q),v=dice(q+71);if(v.x>share)continue;
  float R=(.16+.30*v.y*v.y),t=length(p-(vec3(q)+.2+.6*r))/R;if(t>2.2)continue;
  float in_=-(1.-smoothstep(.0,.98,t)*1.)*.75,rim=exp(-pow((t-1.)/.17,2.))*.55,out_=t>1.?exp(-(t-1.)*3.2)*.22:.0,peak=v.z>.6?exp(-t*t*36.)*.3:0.;
  h+=(in_*step(t,1.)+rim+out_+peak)*R*(.45+.55*v.z);fresh+=v.z*v.z*exp(-t*t*1.2);}
 return h/n;}
vec2 face(vec3 s){ // height, brightness
 vec3 w=vec3(soft(s*3.),soft(s*3.+9.),soft(s*3.+17.))*.35;float sea=smoothstep(.00,.12,heap(s*1.75+w*1.3+vec3(2.3,.4,1.1),6)*1.25+.13*s.y-.09*s.x-.02);
 float h=0.,f,young=0.;h+=bowl(s+w*.05,4.3,.14*(1.-.7*sea),f)*.55;young+=f*.3;h+=bowl(s+w*.02,8.7,.34*(1.-.7*sea),f)*.75;young+=f*.35;h+=bowl(s,17.,.50*(1.-.7*sea),f)*.9;young+=f*.4;h+=bowl(s,37.,.55*(1.-.6*sea),f);young+=f*.35;h+=bowl(s,71.,.5*(1.-.5*sea),f);young+=f*.3;
 h+=(heap(s*9.,6)*.012+heap(s*3.,4)*.016)*(1.-.75*sea);
 float c=mix(.86+.42*heap(s*5.+3.,6),.36+.34*heap(s*6.,6),sea)+.14*young;
 for(int i=0;i<3;i++){vec3 at=normalize(i==0?vec3(-.12,-.70,.70):i==1?vec3(-.34,.16,.90):vec3(-.62,.40,.66)),q=s-at;float r=length(q),a=atan(dot(q,normalize(cross(at,vec3(.2,1.,.1)))),dot(q,normalize(cross(at,cross(at,vec3(.2,1.,.1))))));
  float ray=pow(max(0.,.55+.9*soft(vec3(cos(a)*3.2,sin(a)*3.2,float(i)*7.+r*.8))),3.),R=i==0?.055:.040;c+=(i==0?.55:.34)*ray*exp(-r*(i==0?2.6:5.5))*smoothstep(R*.8,R*1.6,r)+.30*exp(-pow(r/R,4.));h+=(exp(-pow((r-R)/(.22*R),2.))*.5-(1.-smoothstep(0.,R,r)))*R*.35;}
 return vec2(h,c);}
void main(){
 vec2 p=(gl_FragCoord.xy/size*2.-1.)*1.03;float r=dot(p,p);if(r>.9995)p*=.9997/sqrt(r);vec3 s=vec3(p,sqrt(max(0.,1.-dot(p,p))));float e=2.4/size;
 vec3 u=normalize(vec3(s.z,0.,-s.x)),v=cross(s,u);vec2 m=face(s);float a=face(normalize(s+u*e)).x-m.x,b=face(normalize(s+v*e)).x-m.x;
 vec3 g=(u*a+v*b)/e;o=vec4(.5+g.xy*.32,m.y*.62,.5+g.z*.32);
}`
// What the night adds to the sky program of the sea, in place of its simple moon.
const look=across+`
uniform sampler2D galaxyMap,moonMap;uniform float milky,pixel,moonSize;
vec4 galaxyAt(vec3 d,float lod){vec4 g=textureLod(galaxyMap,vec2(atan(d.x,-d.z)*.15915494+.5,asin(clamp(d.y,0.,1.))*.63661977),lod);g.rgb*=g.rgb*2.5;return g;}
// Low over the sea there is more air in the way: dimmer and redder.
vec3 thinned(float y){return exp(-vec3(.055,.095,.165)/max(.05,y+.02));}
uint mix3(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return n^(n>>16u);}
float soft3(vec3 p){ivec3 c=ivec3(floor(p));vec3 f=fract(p),u=f*f*(3.-2.*f);float s=0.;
 for(int i=0;i<8;i++){ivec3 q=ivec3(i&1,(i>>1)&1,i>>2);uint n=mix3(uvec3(c+q+4096));vec3 g=vec3(uvec3(n,n>>10u,n>>20u)&1023u)/511.5-1.,w=mix(1.-u,u,vec3(q));s+=dot(g,f-vec3(q))*w.x*w.y*w.z;}return s;}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
// Stars sit in the cells of a grid on a cube around you; at most one in each.
vec3 stars(vec3 d,float n,float share,float least,float bright,float most){
 vec3 a=abs(d);float f=a.x>a.y&&a.x>a.z?0.:a.y>a.z?1.:2.;vec3 q=f<.5?d.yzx:f<1.5?d.zxy:d;float s=sign(q.z);vec2 c=floor(q.xy/abs(q.z)*n);vec3 id=vec3(c+n*2.,f*2.+s+n*7.);
 if(h3(id)>share)return vec3(0.);
 float r1=h3(id+17.3),r2=h3(id+41.9),r3=h3(id+73.1),r4=h3(id+99.7);vec3 w=normalize(vec3((c+.12+.76*vec2(r1,r2))/n,s));w=f<.5?w.zxy:f<1.5?w.yzx:w;
 // Many faint ones, few bright ones, as when stars are spread evenly through space.
 vec3 e=d-w;float g=length(e),m=min(least*pow(r3+1e-4,-.72),most),low=smoothstep(.55,.08,d.y);
 float beat=1.-(.10+.34*low)*(.5+.5*sin(time*(3.+7.*r4)+r1*40.)*sin(time*(1.7+3.*r2)+r2*30.));
 vec3 tone=r4<.13?vec3(1.,.58,.32):r4<.33?vec3(1.,.82,.60):r4<.62?vec3(1.,.97,.92):r4<.85?vec3(.78,.87,1.):vec3(.58,.72,1.);
 // The point itself is as small as the screen allows. Whatever is too bright for it goes into a soft halo.
 float R=max(pixel*.62,.00034),core=exp(-g*g/(R*R))*min(m,3.2)*(1.2e-7*7./(R*R)+.12),over=max(0.,m-1.6),edge=max(0.,1.-g*n*8.6);
 float halo=over*(.030*exp(-g/.0011)+.0040*exp(-g/.0045))*edge;
 if(over>2.){vec3 u=normalize(cross(w,vec3(.31,.92,.24))),v=cross(u,w);vec2 k=abs(vec2(dot(e,u),dot(e,v)));float t=max(pixel*.55,.00026);halo+=min(over,9.)*.018*(exp(-k.x*k.x/(t*t)-k.y/.0032)+exp(-k.y*k.y/(t*t)-k.x/.0032))*edge;}
 return (mix(vec3(1.),tone,.85)*core+tone*halo)*beat*bright;
}
`
const shown=`
   vec3 m=lamp;float g=length(d-m);
   if(clear>.002){
     vec4 G=galaxyAt(d,0.);float glare=1.-.70*exp(-g*3.),crowd=.10+.90*G.a;
     // Soft and quiet: the brightest parts are held back most, so the dust and the clouds in it stay to be seen.
     vec3 up=pow(G.rgb,vec3(1.2))*.031*milky*(1.+2.1*smoothstep(.75,1.45,length(d-HEART))); // the coloured clouds on the other sides may show a little more
     up/=1.+4.5*max(up.r,max(up.g,up.b));c*=1.-.42*clear*night*smoothstep(.02,.42,d.y);
     // Detail finer than the painted picture, worked out for each pixel where there is something to see.
     float glow_=max(up.r,max(up.g,up.b));if(glow_>.004)up*=1.+smoothstep(.004,.03,glow_)*(.55*soft3(d*61.)+.42*soft3(d*137.+3.)+.34*soft3(d*311.+7.)*smoothstep(.0022,.0008,pixel));
     float herd=.5+1.15*smoothstep(-.10,.35,soft3(d*4.3+1.)+.6*soft3(d*11.+5.));
     up+=(stars(d,19.,.42,.42,.80,16.)+stars(d,57.,.50,.17,.62,3.4)*(.45+.55*crowd)*herd+stars(d,149.,.50,.085,.55,1.4)*(.20+.55*crowd)*herd+stars(d,390.,.42,.05,.42,.7)*(.08+.50*crowd)*herd)*.34;
     // Now and then one falls.
     float n=floor(time/11.),k=time-n*11.-2.-4.*h3(vec3(n,3.,1.));
     if(k>0.&&k<.9){vec3 a=normalize(vec3(h3(vec3(n,1.,2.))*1.6-.8,.45+.4*h3(vec3(n,2.,5.)),-.8)),v=normalize(vec3(h3(vec3(n,8.,2.))-.5,-.35,.1)),h=normalize(a+v*k*.42);float along=dot(d-h,v),off=abs(dot(d,normalize(cross(a,v))));if(along<0.&&along>-.16)up+=vec3(.8,.92,1.)*exp(-off*off/(pixel*pixel*2.2))*pow(1.+along/.16,2.)*sin(k/.9*3.14159);}
     c+=up*glare*thinned(d.y)*clear*night*smoothstep(-.004,.05,d.y)*(1.-smoothstep(moonSize*1.02,moonSize*.98,g));
   }
   // The moon, a little less than full, so that its craters throw shadows on one side.
   if(g<moonSize*1.3){
     vec3 a=normalize(cross(m,vec3(0.,1.,0.))),b=cross(a,m);vec2 q=vec2(dot(d,a),dot(d,b))/moonSize,p=mat2(.913,.407,-.407,.913)*q;float r=dot(p,p),w=pixel/moonSize*1.3;
     vec3 N=vec3(p,sqrt(max(0.,1.-r)));vec4 t=textureLod(moonMap,p/1.03*.5+.5,max(0.,log2(w*float(textureSize(moonMap,0).x)*.5)));
     vec3 B=normalize(N-vec3(t.rg-.5,t.a-.5)*2.1),L=normalize(vec3(.60,.24,.76));float i=max(0.,dot(B,L)),lit=i*1.9/(i+max(.18,N.z)+.12)*smoothstep(-.06,.06,dot(N,L));
     vec3 f=mix(vec3(1.,.955,.88),vec3(.90,.95,1.02),smoothstep(.55,.25,t.b))*t.b*mix(vec3(1.,.72,.45),vec3(1.),smoothstep(.02,.22,m.y));
     c+=f*(lit*.31+.004)*(1.-smoothstep(1.-w*2.,1.+w,sqrt(r)))*clear*night;
   }
   c+=vec3(.55,.68,.9)*night*clear*(.10*exp(-max(0.,g-moonSize)*26.)+.018*exp(-g*7.))*smoothstep(moonSize*.9,moonSize*1.1,g);
`
// The sky as the water sees it: with the light of the galaxy in it, but no single stars.
const mirrorFS=look+`
uniform sampler2D from;uniform vec2 size;uniform float night;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/size;float y=u.y*u.y,a=(u.x-.5)*6.2831853;vec3 d=vec3(sin(a)*sqrt(1.-y*y),y,-cos(a)*sqrt(1.-y*y));
 vec4 s=textureLod(from,u,0.),G=galaxyAt(d,1.);o=vec4(s.rgb+(mix(G.rgb,vec3(dot(G.rgb,vec3(.33))),.35)*.022*milky+vec3(.0022,.0025,.0032)*(.4+G.a))*thinned(y)*s.a*s.a*night,s.a);}`
export function night(g:Graphics,kit:{skyVS:string,skyFS:string,common:string},light:boolean){
 const {gl}=g,W=light?2048:devicePixelRatio*screen.width>3000&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=8192?8192:4096,H=W/4,M=light?256:768,D=light?1024:2048
 const galaxyP=g.program(cover,galaxyFS),moonP=g.program(cover,moonFS),mirrorP=g.program(cover,'uniform float time;'+mirrorFS)
 const sky=g.program(kit.skyVS,kit.skyFS.replace('void main(){',look+'void main(){').replace(/@n[^]*@m/,shown)),sea=life(g,kit.common),all=[galaxyP,moonP,mirrorP,sky,...sea.programs]
 const galaxy=g.texture(gl.TEXTURE_2D,gl.RGBA8,W,H,0,{mips:true}),wrap=()=>gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);wrap()
 const moon=g.texture(gl.TEXTURE_2D,gl.RGBA8,M,M,0,{mips:true,aniso:4})
 const pair=[0,1].map(()=>{const t=g.texture(gl.TEXTURE_2D,gl.RGBA16F,D,D/4,0,{mips:true});wrap();return {t,f:g.frame([[t]]),of:null as Tex|null}})
 const galaxyF=g.frame([[galaxy]]),moonF=g.frame([[moon]]),N=light?16:W/32;let done=0,turn=0
 const values={galaxyMap:galaxy,moonMap:moon}
 return {sky,values,life:sea.draw,get ready(){return done>N},
  // The two pictures are painted a strip at a time, so that a slow card is never held up.
  prepare(whole:boolean){
   if(done>N||!all.every(p=>p.done()))return
   gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST)
   do{
    if(done<N){gl.enable(gl.SCISSOR_TEST);gl.scissor(0,done*H/N,W,H/N);g.pass(galaxyP,galaxyF,W,H,{size:[W,H]});gl.disable(gl.SCISSOR_TEST);if(done===N-1)g.mips(galaxy)}
    else{g.pass(moonP,moonF,M,M,{size:M});g.mips(moon)}
   }while(++done<=N&&whole)},
  // Gives back the domes with the galaxy in them. The two take turns, each is as fresh as the sky needs.
  domes(v:Record<string,any>,amount:number,milky:number){
   const from=[v.domeA,v.domeB] as Tex[];turn++
   if(pair[0].of!==from[0]&&pair[1].of===from[0]&&!(turn%2))pair.reverse()
   pair.forEach((p,i)=>{if(p.of!==from[i]||turn%6===3*i){g.pass(mirrorP,p.f,D,D/4,{...values,from:from[i],size:[D,D/4],night:amount,milky});g.mips(p.t);p.of=from[i]}})
   return {domeA:pair[0].t,domeB:pair[1].t,domeMix:v.domeMix,domeWide:D}
  }}
}
export type Night=ReturnType<typeof night>
