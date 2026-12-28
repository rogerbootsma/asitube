// How a wisp of high ice cloud gets its shape. No strands are drawn: the ice is
// followed on its way down. A small head of cloud lets crystals go. A crystal of
// fall speed v has sunk z after z/v seconds, and wind that grows evenly with
// height has then carried it S*z*z/(2*v) aside: a parabola. Big crystals fall
// fast and stay close to one steep curve, which gives a wisp its crisp edge.
// Small ones hang behind and drift far, which gives it the torn, feathered side.
// (Harimaya 1968: the shape depends on crystal mass and wind shear.)
//
// For every pixel the way back is short: for each fall speed there is just one
// place in the head, and one moment, that the ice there can have come from.
// Turbulence is undone first, large swirls before small ones.
const both=`
uniform int kind;uniform float seed;uniform vec2 size;out vec4 o;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453)*2.-1.;}
float h1(float n){return fract(sin(n*91.345+seed*17.23)*47453.5453);}
float gn(vec2 p){p+=seed*7.31;vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+1.),f-1.),u.x),u.y);}
float fbm(vec2 p){return gn(p)*.55+gn(p*2.03+3.1)*.28+gn(p*4.1+7.7)*.15;}
vec2 curl(vec2 p){const float e=.03;return vec2(gn(p+vec2(0.,e))-gn(p-vec2(0.,e)),gn(p-vec2(e,0.))-gn(p+vec2(e,0.)))/(2.*e);}
// Silk: threads within threads, down to the finest. u runs across the threads
// and h along them. In stirred air the amount of ice varies by factors, not by
// steps, so the sum of all sizes goes through exp(): many soft gaps, few bright
// lines.
float silk(float u,float h,float id,float hard){
 float n=0.,f=9.,a=.95;for(int i=0;i<6;i++){if(f>520.)break;n+=gn(vec2(u*f+id*3.7,h*f*.13+id*1.9+float(i)*5.))*a;f*=2.17;a*=.74;}
 return exp(n*hard-.16*hard*hard);
}
`
// Pictures 0 to 5: trails of falling ice.
export const wispF=both+`
struct Head{vec2 at;float wide,much,shear,life;};
Head headOf(int i){
 float a=h1(float(i)+1.),b=h1(float(i)+21.),c=h1(float(i)+41.),d=h1(float(i)+61.),n=float(i);Head h;
 if(kind==0){ // One great wing, with tufts that stand up along its back.
   if(i==0)h=Head(vec2(-.80,.37),.062,2.7,2.5,.98);
   else if(i<8){float u=n/8.;h=Head(vec2(-.70+.92*u+.05*a,.40-.50*u*u-.05*u+.05*b),.018+.034*c,.45+.75*d,2.4+1.4*a,.28+.30*b);}
   else h=Head(vec2(-.2+.7*a,.42-.2*b),.010+.014*c,.3+.4*d,2.2,.22);}
 else if(kind==1){ // A flight of mare's tails, one behind the other.
   h=Head(vec2(-.92+.21*n+.09*a,.40-.075*n+.16*(b-.5)),.016+.034*c*c,.8+1.1*d,1.7+.9*a,.40+.36*b);}
 else if(kind==2){ // Long, low streamers in a strong wind.
   h=Head(vec2(-.98+.13*n+.10*a,.40-.60*b),.018+.030*c,.7+.9*d,5.5+3.*a,.26+.20*b);}
 else if(kind==3){ // A pair of wings.
   if(i<2)h=Head(vec2(-.84+.62*n,.40-.03*n),.040-.008*n,2.1,1.9+.5*n,.86-.12*n);
   else h=Head(vec2(-.80+.17*(n-2.)+.06*a,.38-.055*(n-2.)-.10*b),.012+.020*c,.4+.7*d,2.1,.25+.2*b);}
 else if(kind==4){ // Ribs: trail after trail, joined into one curtain.
   h=Head(vec2(-.93+.085*n+.03*a,.41-.012*n-.07*b),.022+.020*c,.45+.55*d,1.75+.2*a,.62+.26*b);}
 else{ // Loose down: small tufts everywhere.
   h=Head(vec2(-.95+1.65*a,.41-.66*b),.010+.022*c*c,.5+.8*d,1.6+1.8*b,.16+.24*c);}
 return h;
}
// How much ice of fall speed v is here, that left its head a widths beside the
// middle, t ago. Ice of nearly one size stays together, and what left at the same
// moment does too: the first gives long threads, the second soft ribs.
float ice(float a,float v,float t,float z,float X,Head h,float id){
 float g=log(v),w=h.wide,fine=smoothstep(.0,w*5.,z);
 float n=fbm(vec2(g*3.6+id*5.7,t*.7+a*.35))*1.25+fbm(vec2(g*10.+id*3.1,t*1.5+a*1.1+id))*.65*fine+gn(vec2(t*2.6+id*9.,g*1.1+a*.4))*.55;
 float thread=smoothstep(-.50,.50,n);thread=mix(.16,1.55,thread*thread*(1.4-.4*thread));
 float many=exp(-pow((v-.90)/.27,2.))*1.75+.40*exp(-pow((v-.42)/.30,2.));       // mostly big crystals
 float left=exp(-pow(z/h.life,2.)*2.5-t*.5),thin=1./(1.+pow(max(0.,X)/(w*8.),1.1)); // it dries up, and spreads
 return exp(-a*a*1.25)*thread*many*smoothstep(1.08,.92,v)*left*thin;
}
// Which fall speed brings ice to this place follows from the parabola:
// v=S*z*z/(2*x), with x the way aside and z the way down.
float trail(vec2 p,Head h,float id){
 float w=h.wide;vec2 r=p-h.at;float z=w*.9-r.y;
 // The head itself moves with the wind, so a trail leaves it at a slant.
 r.x-=.46*max(0.,z)*(1.-.35*min(1.,z/h.life));if(r.x<-4.*w||z<-2.5*w||z>h.life*1.1)return 0.;
 // The head: ice still forming, torn upward and back by its own warmth.
 vec2 q=vec2(r.x+r.y*.9,r.y-w*.2)/vec2(w*1.7,w*1.15);float e=fbm(p*vec2(13.,19.)+id*3.)*2.3+fbm(p*41.+id)*.9;
 // Threads there run in all directions, wound up by the same warmth.
 vec2 y=p+vec2(gn(p*17.+id),gn(p*17.+id+9.))*.030+vec2(gn(p*43.+id),gn(p*43.+id+9.))*.010;
 float tangle=.5*(silk(y.x*.9+y.y*.5,y.y*2.-y.x,id+20.,1.05)+silk(y.y*1.1-y.x*.35,y.x*2.,id+30.,1.05));
 float sum=smoothstep(1.7,-.6,length(q)-e*.75)*.62*exp(-dot(q,q)*.30)*tangle;
 if(z<=0.)return sum*h.much;
 const int N=30;float k=h.shear*z*z*.5,start=smoothstep(0.,w*2.2,z);
 // Close to the head go through the fall speeds, further down through the
 // width of the head: always the one that changes slowest from place to place.
 float far_=smoothstep(.5,2.,k*1.6/w),A=0.,B=0.;
 if(far_<1.)for(int j=0;j<N;j++){float v=mix(.12,1.08,(float(j)+.5)/float(N)),a=(r.x-k/v)/w;if(abs(a)<2.3)A+=ice(a,v,z/v,z,r.x,h,id);}
 if(far_>0.)for(int j=0;j<N;j++){float a=(float(j)+.5)/float(N)*4.4-2.2,X=r.x-a*w;if(X<=1e-4)continue;float v=k/X;if(v<1.08&&v>.05)B+=ice(a,v,z/v,z,X,h,id);}
 // The finest threads fan out from the head: across it close by, by size of
 // crystal further down. A thin breath of ice hangs between them.
 float fan=r.x/(w*1.1+k),thread=mix(1.,silk(fan*.24,z*.8,id+40.,1.2),smoothstep(-w,w*2.5,z)*.92);
 return (sum*(1.-.35*start)+mix(A*.95,B*1.0,far_)/float(N)*4.1*start*mix(.72,1.,smoothstep(w*2.,w*7.,z))*(thread*.88+.12))*h.much;
}
void main(){
 vec2 p=(gl_FragCoord.xy/size*2.-1.)*vec2(1.,.5),r=p;
 // Swirls, biggest first. Shear stretches them, so they lie long along the wind,
 // and the air is calm in one place and rough in the next.
 mat2 lie=mat2(.83,.56,-.56,.83);vec2 q=lie*p;float rough=smoothstep(-.25,.45,gn(q*2.1+40.));
 float big=kind==9?.9:kind==10?1.25:kind>5?.55:1.;q+=curl(q*vec2(.9,1.5)+11.)*.055*big;q+=curl(q*vec2(2.1,4.2)+5.)*.017*big;q+=curl(q*vec2(4.6,11.)+2.)*mix(.0022,.0085,rough);q+=curl(q*vec2(12.,29.))*mix(.0006,.0036,rough);q+=curl(q*vec2(30.,74.))*mix(.0002,.0013,rough);
 p=q*lie;
 float d=0.;int many=kind==0?11:kind==3?9:kind==4?17:kind==5?16:9;
 for(int i=0;i<many;i++)d+=trail(p,headOf(i),float(i));
 // Dry air eats into it, more where it is thin, in shreds along the wind.
 float tear=fbm(q*vec2(2.6,13.)+61.)*.9+fbm(q*vec2(7.,41.)+17.)*.45;if(kind<6)d=max(0.,d*(1.+.30*tear)-.05*smoothstep(.1,-.45,tear)-.008);
  vec2 e=smoothstep(vec2(1.,.5),vec2(.80,.37),abs(r));
 d*=e.x*e.y;
 o=vec4(d,0.,0.,1.);
}`
// Pictures 6 to 10: wings and tufts.
export const wingF=both+`
// One side of a wing: how long its threads are, how flat they leave the spine,
// how much they bend, and how much ice they carry.
struct Side{float len,flat_,bend,much;};
// A wing: ice that grows along a line and is then drawn away from it by winds
// that differ above and below (cirrus vertebratus, the fish-bone cloud).
float wing(vec2 p,vec2 at,float turn,float len,float arch,float w,Side up,Side dn,float much,float id){
 float c=cos(turn),s=sin(turn);vec2 r=p-at;
 // Small ones are as finely combed as big ones, and more tangled.
 float fine=pow(clamp(1.3/len,1.,8.),.60),tiny=smoothstep(.95,.3,len);
 r+=(vec2(gn(p*7.+id*3.),gn(p*7.+id*3.+50.))*.10+vec2(gn(p*19.+id),gn(p*19.+id+50.))*.035+vec2(gn(p*47.+id),gn(p*47.+id+50.))*.010)*tiny;
 r=vec2(r.x*c+r.y*s,r.y*c-r.x*s);
 float m=r.x/len;r.y-=arch*4.*m*(1.-m);r.y-=gn(vec2(r.x*2.2,id*7.))*.03;
 Side a=dn;if(r.y>0.)a=up;float h=sqrt(r.y*r.y+.00005)-.00707,both=smoothstep(-.012,.012,r.y);a.much=mix(dn.much,up.much,both);
 // The longer ice has been on its way, the more the air has stirred it.
 r.x+=(gn(r*vec2(5.,7.)+id*9.)*.085+gn(r*vec2(13.,17.)+id)*.030+gn(r*vec2(31.,37.)+id)*.012)*smoothstep(0.,.30,h);h*=1.+gn(r*vec2(5.,6.)+id*5.)*.22;
 // Back along the thread to where it left the spine.
 float u=r.x-a.flat_*(sqrt(h+.0022)-.0469)-a.bend*h*h,v=u/len;if(v<-.05||v>1.05)return 0.;
 // It begins as a loose whisk, not as a point, and has thin places on its way.
 float ends=smoothstep(-.05,mix(.30,.46,tiny),v+.10*gn(r*vec2(4.,21.)+id*2.)+.05*gn(r*vec2(9.,60.)+id))*smoothstep(1.02,mix(.50,.45,tiny),v)*mix(.45,1.15,smoothstep(-.35,.25,gn(vec2(u*2.6,id*17.))+.4*gn(vec2(u*6.,id*8.))));
 // Locks: neighbouring threads are about as long, and there are gaps.
 float lock=gn(vec2(u*7.,id*3.))*.9+gn(vec2(u*19.,id*5.))*.55,L=a.len*mix(pow(clamp(v*1.35+.24,0.,1.),.60),pow(clamp(v*1.6+.10,0.,1.),.55),tiny)*mix(1.,.55,smoothstep(.6,1.,v))*exp(lock*.75);
 float f=h/max(L,.004);if(f>4.5&&h>5.*w)return 0.;
 float body=exp(-f*1.9)*smoothstep(1.9,.5,f);
 float soft=exp(-f*2.4)*.30+.10*exp(-f*1.1);
 float side=(body*silk(u*fine,h*fine,id,1.15+.25*tiny)*(.55+.75*smoothstep(-.35,.45,lock))*.85+soft*(.8+.5*gn(r*vec2(4.,9.)+id)))*a.much;
 // The spine itself: silk as well, but lying along it.
 float W=w*(mix(1.7,.55,tiny)+mix(.05,1.2,tiny)*smoothstep(0.,.35,v))*exp(gn(vec2(r.x*7.,id*11.))*.9),z=h/W,knots=.55+.9*smoothstep(-.3,.45,gn(vec2(r.x*5.,id*13.))+.5*gn(vec2(r.x*17.,id*4.)));
 float core=(exp(-z*z*.8)*.55+.45*exp(-sqrt(z*z+.05)*.75))*mix(silk(u*.8*fine,h*1.5*fine,id+3.,.9),silk((r.y*1.1+r.x*.16)*fine,r.x*1.6*fine,id+3.,1.05),.45);
 // The end that points ahead is only a few loose threads.
 float point=mix(smoothstep(.02,.44,v+.12*gn(vec2(u*5.,id*21.))+.10*gn(r*vec2(3.,34.)+id)),1.,tiny);
 return (side*(.45+.55*point)+core*knots*1.15*point)*ends*much;
}
// The wings of each picture. One call in a loop, not one for every wing: some
// drivers copy the whole formula at every call, and then take long to build it.
struct Wing{vec2 at;float turn,len,arch,w;Side up,dn;float much,id;};
Wing wingOf(int i){
 float n=float(i),k=h1(3.);Wing g;
 if(kind==6){ // The comb: a bright spine, long threads swept up and back, a short beard below.
   if(i==0)g=Wing(vec2(-.78,-.32+.06*k),.40-.10*k,1.70,.05*k,.026,Side(.42,-.42,-.55,.62),Side(.10,.10,.8,.8),1.0,1.+k*9.);
   else g=Wing(vec2(-.30,-.36),.30,1.15,.04,.010,Side(.12,-.35,-.5,.5),Side(.07,.10,.8,.6),.42,15.+k*9.);
 }else if(kind==7){ // The feather: both sides stream towards the tip, with a fainter one
   // beside it, so that it is a cloud and not a feather.
   if(i==0)g=Wing(vec2(.86,.16-.10*k),3.30+.16*k,1.80,-.07+.10*k,.014,Side(.10+.10*k,.62,1.2,.55),Side(.44,.56,.7,.62),1.0,2.+k*9.);
   else g=Wing(vec2(.40,.20-.34*k),3.36,1.25,.05,.012,Side(.16,.6,1.,.5),Side(.24,.5,1.,.5),.48,12.+k*9.);
 }else if(kind==8){ // Two wings in one line, with long veils over them.
   if(i==0)g=Wing(vec2(-.86,.02),-.06,.80,.02,.020,Side(.34,.55,.2,.42),Side(.36,.42,.9,.72),1.1,3.);
   else g=Wing(vec2(-.02,.06),-.09,1.05,.03,.022,Side(.40,.65,.2,.45),Side(.40,.45,.9,.75),1.1,4.);
 }else{
   float a=h1(n+1.),b=h1(n+21.),c=h1(n+41.),e=h1(n+61.);
   if(kind==9){ // Flames: tufts that hang from a point and flare upward, one side more than the other.
     float l=.26+.50*c*c;vec2 at=vec2(-.84+.175*n+.10*a,-.38+.50*b*(1.-l));
     g=Wing(at,1.52-(at.x+.05)*.80+.36*(a-.5),l,.12*(b-.5),.012+.010*c,Side(l*(.18+.55*e),.26,.5,.80),Side(l*(.73-.55*e),.26,.5,.80),.60+.60*c,n+5.);
   }else{ // Down: curled tufts, each with a trail along the wind.
     float l=.18+.34*c*c;
     g=Wing(vec2(-.96+.42*mod(n,4.)+.36*a,.40-.21*floor(n/4.)-.14*b),-.42+.8*(e-.5),l,.16*(a-.5),.009+.012*c,Side(l*(.05+.12*e),.35,1.2,.8),Side(l*(.30+.45*b),.42,1.4,.70),.38+.60*e,n+30.);}
 }
 return g;
}
void main(){
 vec2 p=(gl_FragCoord.xy/size*2.-1.)*vec2(1.,.5),r=p;
 // Swirls, biggest first. Shear stretches them, so they lie long along the wind,
 // and the air is calm in one place and rough in the next.
 mat2 lie=mat2(.83,.56,-.56,.83);vec2 q=lie*p;float rough=smoothstep(-.25,.45,gn(q*2.1+40.));
 float big=kind==9?.9:kind==10?1.25:kind>5?.55:1.;q+=curl(q*vec2(.9,1.5)+11.)*.055*big;q+=curl(q*vec2(2.1,4.2)+5.)*.017*big;q+=curl(q*vec2(4.6,11.)+2.)*mix(.0022,.0085,rough);q+=curl(q*vec2(12.,29.))*mix(.0006,.0036,rough);q+=curl(q*vec2(30.,74.))*mix(.0002,.0013,rough);
 p=q*lie;
 float d=0.;int many=kind<9?2:kind==9?10:16;
 for(int i=0;i<many;i++){Wing g=wingOf(i);d+=wing(p,g.at,g.turn,g.len,g.arch,g.w,g.up,g.dn,g.much,g.id);}
 vec2 e=smoothstep(vec2(1.,.5),vec2(.80,.37),abs(r));
 // The big wings run out in strands well before the edge of their picture.
 if(kind>5){vec2 far=abs(r)*vec2(1.,2.)+.20*gn(q*vec2(1.7,5.)+71.)+.13*gn(q*vec2(4.,9.)+33.)+.02*gn(q*vec2(9.,40.)+5.);vec2 g=smoothstep(vec2(.99),vec2(.52,.66),far);float keep=g.x*g.y;d=max(0.,d*keep-.05*(1.-keep));}
 d*=e.x*e.y;
 o=vec4(d,0.,0.,1.);
}`
