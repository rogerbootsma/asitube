// Stands in for the engine's own ocean, which the Open Sea does not need. What stays are the looks into the map of light.
import type {Graphics} from './gl'
export function ocean(_:Graphics){return {slope:undefined,lost:undefined,blow:undefined,tune(..._a:number[]){},run(..._a:number[]){},at(..._a:number[]){return undefined}}}
export const seaLook=`
uniform sampler2D sunMap,topMap;uniform vec3 mapAt,mapRight,mapUp,mapLamp;uniform vec2 mapHalf,topAt;uniform float mapOn,mapKind,topHalf;
float cloudAt(vec3 q,float lod){
 vec3 r=q-mapAt;vec2 u=vec2(dot(r,mapRight),dot(r,mapUp))/mapHalf,e=smoothstep(1.,.86,abs(u));float in_=e.x*e.y*mapOn;if(in_<=0.)return 0.;
 vec4 m=textureLod(sunMap,u*.5+.5,lod);if(m.r<.002)return 0.;
 float near=m.g/m.r,far=max(near+.3,m.b/m.r);return m.r*in_*clamp((far-dot(r,mapLamp))/(far-near),0.,1.);
}
float sunAt(vec3 q,float lod){return exp(-6.*cloudAt(q,lod));}
vec2 aboveAt(vec2 x,float lod){vec2 u=(x-topAt)/topHalf,e=smoothstep(1.,.86,abs(u));vec4 m=textureLod(topMap,u*.5+.5,lod);return vec2(m.r*e.x*e.y*mapOn,.5*(m.g+m.b)/max(m.r,1e-3));}
vec3 wingSky(vec3 c,vec3 d,float blur);
`
