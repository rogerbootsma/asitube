// Turns the list of ellipsoids into fields the renderer can read quickly:
//   shape  how far each place is inside or outside a cloud (km, 0.5 = surface)
//   light  how much sun and sky reach each place, and how bright it glows
//   cap    how high the clouds reach above each square of the map
import type {Graphics,Tex} from './gl'
import {cover} from './gl'
import {wide,high,STRIDE,type Sky} from './grow'
export type Size={side:number,tall:number,glow:number,rise:number,mood:number}
export const sizes={
 ultra:{side:640,tall:160,glow:320,rise:80,mood:224},
 high:{side:512,tall:128,glow:256,rise:64,mood:192},
 eco:{side:384,tall:96,glow:192,rise:48,mood:160},
 lite:{side:256,tall:64,glow:128,rise:32,mood:128},
} satisfies Record<string,Size>
// Shared by every shader that looks into the sky.
export const field=`
const float WIDE=${wide}.,HIGH=${high}.;
uniform sampler3D shape,light,raw;
// What the cloud is like here. r firm: 1 hard young heads, 0 old and torn.
// g silk: smooth layers. b body: how much water it holds.
uniform sampler3D mood;
uniform float swell; // km that every cloud grows or shrinks
// Far beyond the 32 km block, regions differ: thicker here, clearer there. It
// keeps the repeating block from showing. 0 while the block itself is lit.
uniform float vary;
float region(vec2 q){return vary*(sin(q.x*.043+q.y*.021+1.3)*sin(q.y*.057-q.x*.017+.4)+.6*sin(q.x*.019-q.y*.031+4.));}
float hull(vec3 p,float lod){return textureLod(shape,vec3(p.xz/WIDE,p.y/HIGH),lod).r-.5+swell+region(p.xz);}
`
const splatV=`
layout(location=0) in vec3 at;layout(location=1) in vec4 body;
uniform float level;uniform float side;out vec2 q;flat out vec4 b;flat out float dy;
void main(){
 vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
 float r=body.x+abs(body.w);
 q=c*r;b=body;dy=level-at.y;
 gl_Position=vec4((at.xz+q)/WIDE*2.-1.,0.,1.);
}`.replace('uniform float level',`const float WIDE=${wide}.;uniform float level`)
const splatF=`
in vec2 q;flat in vec4 b;flat in float dy;uniform float level;out vec4 o;
void main(){
 float r=b.x,ry=b.y;vec3 v=vec3(q/r,dy/ry);float l=length(v);
 // Distance to an ellipsoid, good near the surface and never too long.
 vec3 g=vec3(q/(r*r),dy/(ry*ry));
 float d=l>.001?l*(1.-l)/max(1e-4,length(g)):min(r,ry);
 d=min(d,min(r,ry));
 // Flat underneath.
 d=min(d,(level-b.z)*.9);
 // Red: cloud. Green: dry air that takes cloud away.
 o=b.w<0.?vec4(0.,clamp(.5+d,0.,1.),0.,1.):vec4(clamp(.5+d,0.,1.),0.,0.,1.);
}`
// The character of each lump, averaged where lumps meet.
const moodV=splatV.replace('uniform float level;uniform float side;','layout(location=2) in vec3 kind;uniform float level;uniform float side;flat out vec3 k;').replace('q=c*r;','q=c*r;k=kind;')
const moodF=`
in vec2 q;flat in vec4 b;flat in float dy;flat in vec3 k;out vec4 o;
void main(){
 float far=min(b.w,.35),w=max(0.,1.-length(vec3(q/(b.x+far),dy/(b.y+max(far,.22)))));
 w=w*w*min(b.x,.8);o=vec4(k*w,w);
}`
const settleF=`
uniform sampler3D sums,raw;uniform float level,side;
uniform float deckLevel,deckRelief,deckThick,deckOpen,deckFirm,deckSilk,deckBody;
uniform vec4 upA,upC; // the upper deck: level, thickness, relief, openness · firm, silk, body, on
out vec4 o;
const float WIDE=${wide}.;
void main(){
 vec3 p=vec3(gl_FragCoord.x/side*WIDE,level,gl_FragCoord.y/side*WIDE);
 vec4 s=textureLod(sums,vec3(gl_FragCoord.xy/side,(level)/${high}.),0.);
 // The deck has moods of its own: here fleecy, there smooth, somewhere torn.
 vec3 f=vec3(p.x,0.,p.z);float a=textureLod(raw,f/WIDE+.37,0.).b,c=textureLod(raw,f*2./WIDE+.11,0.).b;
 float v=(a*.6+c*.4-.5)*2.6,up=smoothstep(deckLevel-deckThick,deckLevel+deckRelief,p.y);
 vec3 deck=clamp(vec3(deckFirm*(.55+.75*up)+v*.55,deckSilk-v*.6,deckBody+.25*v+.15*up-.1),0.,1.);
 float w=deckOpen<1.5?.035*(1.-smoothstep(deckLevel+deckRelief,deckLevel+deckRelief+.5,p.y)):0.;
 vec3 above=clamp(vec3(upC.x+v*.35,upC.y-v*.35,upC.z*(1.+.30*v)),0.,1.);
 float w2=upC.w*.035*smoothstep(upA.x-upA.y-upA.z-.75,upA.x-upA.y-upA.z-.35,p.y);
 vec3 k=(s.rgb+deck*w+above*w2+vec3(.5,0.,.7)*1e-5)/(s.a+w+w2+1e-5);
 o=vec4(clamp(k,0.,1.),1.);
}`
const finishF=`
uniform sampler3D lumps,raw;uniform float level;uniform float side;
uniform float deckLevel,deckRelief,deckThick,deckOpen,deckRoll,deckCells,deckComb;
uniform vec4 upA,upC;uniform float upRoll,even; // even: smooth air, no wobble in the lumps above 2.4 km
uniform vec3 lane; // z, half width, floor
out vec4 o;
const float WIDE=${wide}.,HIGH=${high}.;
vec4 n(vec3 p,float k,float lod){return textureLod(raw,p*k/WIDE,lod);} // k repeats per tile
// Honeycomb: distance to the nearest and second nearest cell centre.
vec2 comb(vec2 q,float k){
 q*=k/WIDE;vec2 c=floor(q),f=q-c;float a=9.,b=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   vec2 g=vec2(x,y),i=mod(c+g,k),h=fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.545);
   float d=length(g+.5+(h-.5)*.78-f);if(d<a){b=a;a=d;}else b=min(b,d);
 }
 return vec2(a,b);
}
void main(){
 vec3 p=vec3(gl_FragCoord.x/side*WIDE,level,gl_FragCoord.y/side*WIDE);
 // Bend the lumps, so no head stays a perfect ball.
 float loose=1.-.93*even*smoothstep(2.1,2.6,p.y);
 // Close to the shared base the air is even: it stays flat.
 vec3 up_=vec3(1.,smoothstep(1.0,1.7,p.y),1.);
 vec3 s=p+loose*up_*(vec3(n(p,3.,1.).b,n(p.zxy+3.,3.,1.).b,n(p.yzx+7.,3.,1.).b)-.5)*vec3(.95,.30,.95)
         +loose*up_*(vec3(n(p,9.,1.).b,n(p.zxy+5.,9.,1.).b,n(p.yzx+9.,9.,1.).b)-.5)*vec3(.34,.16,.34);
 vec2 two=textureLod(lumps,vec3(s.xz/WIDE,s.y/HIGH),0.).rg-.5;
 float d=min(two.x,.03-two.y);
 // Crumbs with nothing around them dry up.
 float kin=0.;for(int i=0;i<4;i++){vec2 e=vec2(i==0?1.:i==1?-1.:0.,i==2?1.:i==3?-1.:0.)*.40;kin+=textureLod(lumps,vec3((s.xz+e)/WIDE,s.y/HIGH),0.).r;}
 d-=.22*smoothstep(-.15,-.27,kin*.25-.5);
 // Dry air sinks between the heads and cuts clefts into the sides.
 float cleft=n(p*vec3(1.,.45,1.),11.,1.).b;
 d-=.05*loose*smoothstep(.56,.72,cleft)*smoothstep(.0,.25,d+.2);
 // The low deck: a sheet of rounded cells and long rolls, with openings.
 if(deckOpen<1.5){
   vec3 f=vec3(p.x,0.,p.z);
   float big=n(f,2.,0.).b,mid=n(f+vec3(5.,3.,2.),5.,0.).b;
   // No two regions of a real deck look alike: calm plains, long waves, hills.
   float land=smoothstep(.30,.70,n(f+vec3(9.,1.,4.),1.,0.).b),wavy=smoothstep(.46,.62,n(f+vec3(2.,7.,8.),1.,0.).b);
   vec2 bent=f.xz+vec2(big,mid)*2.2;
   float rolls=.5+.5*sin(6.2831853*(bent.x*9.+bent.y*5.)/WIDE+mid*6.);
   vec3 cell=vec3(bent.x,p.y*.35,bent.y);
   float coarse=n(cell,4.,0.).r,fine=n(cell,9.,0.).r,grain=n(cell,19.,0.).r;
   float lumpy=mix(coarse*.44+fine*.28+grain*.28,coarse*.62+fine*.38,land);
   lumpy=mix(lumpy,lumpy*.55+rolls*.42,deckRoll*mix(.25,.85,wavy));
   float crest=deckLevel+deckRelief*mix(.55,1.25,land)*(lumpy*1.5-.75+(big-.5)*1.7);
   float hole=(big*.55+mid*.45-.5)*2.4+.5-deckOpen; // under 0 the deck is gone
   // Pancakes: every cell of rising air makes its own flat cloud, drawn out by
   // the wind, some touching, some alone.
   float cake=textureLod(raw,vec3(bent.x*5.,p.y*.6,bent.y*9.)/WIDE,1.2).r*.62+textureLod(raw,vec3(bent.x*13.,p.y*.6+9.,bent.y*24.)/WIDE,1.).r*.38;
   hole=mix(hole,(cake-.62)*1.9+(big-.5)*2.2+(.5-deckOpen),deckCells);
   if(deckComb>0.){
     // Closed cells: domes with cracks around them. Open cells: rings of small
     // clouds around empty middles. Both live side by side, region by region.
     vec2 c=comb(f.xz+(vec2(big,mid)-.5)*vec2(1.5,1.3),11.);float edge=c.y-c.x;
     float type=smoothstep(.44,.56,n(f+vec3(6.,2.,11.),1.,0.).b*.8+big*.2);
     float shut=min((edge-.13)*2.4+(mid-.5)*.35+(lumpy-.62)*.3,.60),ring=(.17-edge)*2.6+(lumpy-.62)*1.2+(mid-.5)*.7;
     hole=mix(hole,mix(shut,ring,type)+(.5-deckOpen),deckComb);
     crest=mix(crest,deckLevel+deckRelief*(mix(1.15-2.2*c.x*c.x,.75+(.25-edge)*1.6,type)-.35+(lumpy-.6)*1.0),deckComb);
   }
   float bottom=deckLevel-deckThick-.12*(mid-.5),full=1.-exp(-max(0.,hole+.10*(lumpy-.6))*3.4);
   crest=mix(bottom+.10,crest,sqrt(full));bottom+=.22*(1.-full);
   float sheet=min(min(crest-p.y,(p.y-bottom)*1.2)*.72,hole*1.1);
   // A soft union keeps the feet of the towers buried in the deck.
   float h=max(0.,.16-abs(d-sheet));
   d=max(d,sheet)+h*h/.64;
 }
 // The upper deck: a second ceiling of cloud, high above the house. From below
 // you see its rows, its cells, and the waves that hang from it.
 if(upC.w>0.){
   vec3 f=vec3(p.x,0.,p.z);
   float big=n(f+vec3(3.,6.,1.),2.,0.).b,mid=n(f+vec3(8.,2.,5.),5.,0.).b,slow=n(f+vec3(1.,9.,7.),1.,0.).b;
   vec2 bent=f.xz+vec2(big,mid)*1.7;
   float roll=.5+.5*sin(6.2831853*(bent.x*6.+bent.y*17.)/WIDE+mid*5.);
   float cake=textureLod(raw,vec3(bent.x*7.,p.y*.5,bent.y*10.)/WIDE,1.1).r*.56+textureLod(raw,vec3(bent.x*17.,p.y*.5+9.,bent.y*25.)/WIDE,.7).r*.44;
   float form=mix(smoothstep(.40,.82,cake),roll*.65+smoothstep(.40,.82,cake)*.35,upRoll);
   float hole=(form-.55)*mix(1.5,1.1,upRoll)+(big-.5)*1.9+(slow-.5)*1.5+.5-upA.w;
   float full=1.-exp(-max(0.,hole)*3.);
   // Swells as wide as hills, with sharper crests hanging down between them.
   float w1=n(vec3(bent.x,0.,bent.y)+vec3(4.,1.,2.),3.,0.).b,w2=n(vec3(bent.x*1.3,0.,bent.y*2.6)+vec3(2.,8.,3.),4.,0.).b;
   float hang=(1.-sqrt(pow(w1-.5,2.)*16.+.30))*.75+(.5+.5*sin(6.2831853*(bent.x*4.-bent.y*13.)/WIDE+w2*9.+big*4.))*.40;
   float middle=upA.x+(big-.5)*.35,bottom=middle-upA.y*full*(.30+.70*form)-upA.z*hang*full,top=middle+upA.y*.5*full*(.5+.7*form);
   float sheet=min(min(top-p.y,p.y-bottom)*.72,hole*1.1);
   float h=max(0.,.16-abs(d-sheet));
   d=max(d,sheet)+h*h/.64;
 }
 // Keep the flight lane open.
 float zone=max(abs(p.z-lane.x)-lane.y+.28*(n(p,7.,1.).b-.5),max(lane.z-p.y,p.y-lane.z-2.9));
 d=min(d,zone*.9+.02);
 o=vec4(clamp(.5+d,0.,1.),0.,0.,1.);
}`
// Height that splits the sky into a lower and an upper part for the map.
const MIDDLE=5
const capF=`
uniform sampler3D shape;uniform int from;uniform sampler2D below;uniform float columns;out vec4 o;
// For each square of the map: r top of what lies in the lower part of the sky,
// g one minus the underside of what lies in the upper part, b top of it all.
// Between r and g there is nothing but air, and rays cross it in one leap.
void main(){
 if(from<0){
   vec2 uv=gl_FragCoord.xy/columns;int n=textureSize(shape,1).z,split=int(float(n)*${(MIDDLE/high).toFixed(4)});float roof=0.,under=float(n+2),top=0.;
   for(int k=0;k<n;k++)if(textureLod(shape,vec3(uv,(float(k)+.5)/float(n)),1.).r>.06){
     top=float(k+2);if(k<=split)roof=float(k+2);if(k>=split)under=min(under,float(k-1));
   }
   o=vec4(roof/float(n),1.-under/float(n),top/float(n),1.);return;
 }
 ivec2 c=ivec2(gl_FragCoord.xy)*2;
 vec4 m=vec4(0.);for(int i=0;i<4;i++)m=max(m,texelFetch(below,c+ivec2(i&1,i>>1),from));
 o=vec4(m);
}`
// Light. For each place: one path to the sun, five towards the sky.
const lightF=field+`
uniform int reaches;uniform float layer,columns,rows,thick;uniform vec3 lamp;out vec4 o;
float mass(vec3 p,float lod){
 if(p.y>HIGH||p.y<0.)return 0.;
 float h=hull(p,lod);if(h<-.07)return 0.;
 // Torn and thin parts let more light through.
 vec3 k=textureLod(mood,vec3(p.xz/WIDE,p.y/HIGH),0.).rgb;
 return smoothstep(-.07,.13,h-.05*(1.-k.r))*mix(.12,1.,k.b*k.b);
}
void main(){
 vec3 p=vec3(gl_FragCoord.x/columns*WIDE,layer/rows*HIGH,gl_FragCoord.y/columns*WIDE);
 vec3 L=normalize(vec3(lamp.x,max(lamp.y,.012),lamp.z));
 float exit=min(26.,(HIGH-p.y)/L.y),od=0.,t=.14,ds=.10;
 for(int i=0;i<reaches;i++){
   if(t>=exit||od>9.)break;
   float w=min(ds,exit-t);
   od+=w*mass(p+L*(t+w*.5),clamp(log2(ds/.09),0.,4.));
   t+=w;ds*=1.20;
 }
 float open=0.;
 for(int i=0;i<6;i++){
   float a=float(i)*1.2566;vec3 v=i==5?vec3(0.,1.,0.):vec3(cos(a)*.80,.60,sin(a)*.80);
   float s=.16,k=0.;
   for(int j=0;j<4;j++){k+=mass(p+v*s,float(j)*.6)*s*.9;s*=2.1;}
   open+=exp(-k*2.6);
 }
 open/=6.;
 float here=mass(p,0.);
 // od is in km of solid cloud. Stored so that thin and thick both keep detail.
 float sun=1./(1.+od*6.);
 o=vec4(sun,open,here*exp(-od*thick*.10),here);
}`
export function volume(g:Graphics,raw:Tex,spare:Tex,size:Size){
 const {gl}=g,{side,tall,glow,rise,mood:wideM}=size,CAP=256
 const make=(mips:boolean)=>{const t=g.texture(gl.TEXTURE_3D,mips?gl.R16F:gl.RG16F,side,side,tall,{wrap:gl.REPEAT,mips});gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE);return t}
 const shape=make(true)
 const light=g.texture(gl.TEXTURE_3D,gl.RGBA8,glow,glow,rise,{wrap:gl.REPEAT,mips:true});gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE)
 const tallM=wideM/4,mood=g.texture(gl.TEXTURE_3D,gl.RGBA8,wideM,wideM,tallM,{wrap:gl.REPEAT});gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE)
 const cap=g.texture(gl.TEXTURE_2D,gl.RGBA8,CAP,CAP,0,{wrap:gl.REPEAT,mips:true,filter:gl.NEAREST})
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_NEAREST)
 const splat=g.program(splatV,splatF,'splat'),stamp=g.program(moodV,moodF,'mood'),settle=g.program(cover,settleF,'settle'),finish=g.program(cover,finishF,'finish'),caps=g.program(cover,capF,'cap'),lit=g.program(cover,lightF,'light')
 function build(sky:Sky){
   const lumps=make(false)
   const sums=g.texture(gl.TEXTURE_3D,gl.RGBA16F,wideM,wideM,tallM,{wrap:gl.REPEAT})
   // One list per slice of the ellipsoids that touch it.
   const step=high/tall,{lumps:d,count}=sky
   function slices(rows:number,small:number){
     const step=high/rows,lists:number[][]=Array.from({length:rows},()=>[])
     for(let i=0;i<count;i++){
       const k=i*STRIDE;if(d[k+3]<small||small&&d[k+6]<0)continue
       const x=d[k],y=d[k+1],z=d[k+2],r=d[k+3],ry=d[k+4],base=d[k+5],grip=d[k+6],reach=Math.abs(grip),R=r+reach
       const a=Math.max(0,Math.floor((Math.max(y-ry-reach,base-reach))/step)),b=Math.min(rows-1,Math.ceil((y+ry+reach)/step))
       const xs=[((x%wide)+wide)%wide],zs=[((z%wide)+wide)%wide]
       if(xs[0]<R)xs.push(xs[0]+wide);else if(xs[0]>wide-R)xs.push(xs[0]-wide)
       if(zs[0]<R)zs.push(zs[0]+wide);else if(zs[0]>wide-R)zs.push(zs[0]-wide)
       for(let s=a;s<=b;s++)for(const u of xs)for(const v of zs)lists[s].push(u,y,v,r,ry,base,grip,d[k+7],d[k+8],d[k+9])
     }
     const total=lists.reduce((a,l)=>a+l.length,0),all=new Float32Array(total),starts:number[]=[]
     let at=0;for(const l of lists){starts.push(at);all.set(l,at);at+=l.length}
     return {starts,buf:g.buffer(gl.ARRAY_BUFFER,all),counts:lists.map(l=>l.length/STRIDE)}
   }
   const vao=gl.createVertexArray()!
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.depthMask(false);gl.enable(gl.BLEND)
   function stampAll(p:typeof splat,into:Tex,w:number,rows:number,small:number){
     const {starts,buf,counts}=slices(rows,small),size=STRIDE*4
     p.use({side:w})
     for(let s=0;s<rows;s++){
       const f=g.frame([[into,s]])
       gl.viewport(0,0,w,w);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
       if(counts[s]){
         gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
         ;[[0,3,0],[1,4,12],[2,3,28]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,size,starts[s]*4+o);gl.vertexAttribDivisor(i,1)})
         p.use({level:(s+.5)*high/rows})
         gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,counts[s])
       }
       g.drop(f)
     }
     g.scrap(buf)
   }
   gl.blendEquation(gl.MAX);stampAll(splat,lumps,side,tall,0)
   gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);stampAll(stamp,sums,wideM,tallM,.10)
   gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND)
   gl.bindVertexArray(null);gl.deleteVertexArray(vao)
   const k=sky.deck,u=sky.upper,above={upA:u?[u.level,u.thick,u.relief,u.open]:[20,0,0,2],upC:u?[u.firm,u.silk,u.body,1]:[0,0,0,0]}
   for(let s=0;s<tallM;s++){
     const f=g.frame([[mood,s]])
     g.pass(settle,f,wideM,wideM,{sums,raw,side:wideM,level:(s+.5)*high/tallM,deckLevel:k.level,deckRelief:k.relief,deckThick:k.thick,deckOpen:k.open,deckFirm:k.firm,deckSilk:k.silk,deckBody:k.body,...above})
     g.drop(f)
   }
   g.free(sums)
   for(let s=0;s<tall;s++){
     const f=g.frame([[shape,s]])
     g.pass(finish,f,side,side,{lumps,raw,side,level:(s+.5)*step,deckLevel:k.level,deckRelief:k.relief,deckThick:k.thick,deckOpen:k.open,deckRoll:k.roll,deckCells:k.cells,deckComb:k.comb??0,...above,upRoll:u?.roll??0,even:sky.even??0,lane:[wide/2,1.05,2.75]})
     g.drop(f)
   }
   g.mips(shape);g.free(lumps)
   for(let l=0;l<=Math.log2(CAP);l++){
     const f=g.frame([[cap,0,l]]),w=CAP>>l
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cap.id)
     if(l){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_BASE_LEVEL,l-1);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,l-1)}
     g.pass(caps,f,w,w,{shape,below:l?cap:spare,from:l?0:-1,columns:CAP});g.drop(f)
   }
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cap.id)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_BASE_LEVEL,0);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,Math.log2(CAP))
 }
 // Light a few layers at a time. Returns true once all are done.
 let layer=rise,frames:WebGLFramebuffer[]|undefined
 function relight(){layer=0}
 function shine(values:Record<string,any>,layers:number){
   if(layer>=rise)return true
   frames??=Array.from({length:rise},(_,i)=>g.frame([[light,i]]))
   lit.use({...values,reaches:26,shape,columns:glow,rows:rise})
   for(const stop=Math.min(rise,layer+layers);layer<stop;layer++)g.pass(lit,frames[layer],glow,glow,{shape,mood,layer:layer+.5})
   if(layer>=rise){g.mips(light);return true}
   return false
 }
 return {shape,light,cap,mood,build,relight,shine,get done(){return layer>=rise},CAP}
}
export type Volume=ReturnType<typeof volume>
