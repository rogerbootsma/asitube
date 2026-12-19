import {volume,march} from '../sky/clouds'
import * as T from 'three'
export const dome=`
uniform sampler2D upperSky;
uniform vec2 cloudMotion;
vec4 weatherMap(vec3 d){
 vec3 q=normalize(d+vec3(.0019,0.,-.00063)*cloudMotion.y*abs(d.y));
 vec2 uv=vec2(atan(q.x,-q.z)*.15915494+.5,asin(clamp(q.y,.0,1.))*.63661977);
 return texture(upperSky,uv);
}
`
// Render the upper hemisphere once per weather change, outside the regular draw loop.
export function bakeDome(gl:WebGL2RenderingContext,link:(v:string,f:string)=>{program:WebGLProgram,loc:Record<string,WebGLUniformLocation>}){
 const field=volume()
 const tex=gl.createTexture(),plane=gl.createTexture(),fb=gl.createFramebuffer()
 gl.activeTexture(gl.TEXTURE2)
 gl.bindTexture(gl.TEXTURE_3D,tex)
 gl.texImage3D(gl.TEXTURE_3D,0,gl.RG8,96,96,96,0,gl.RG,gl.UNSIGNED_BYTE,field.image.data as Uint8Array<ArrayBuffer>)
 field.dispose()
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,key,gl.REPEAT)
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.activeTexture(gl.TEXTURE1)
 gl.bindTexture(gl.TEXTURE_2D,plane)
 const width=3072,height=768
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,plane,0)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 gl.activeTexture(gl.TEXTURE0)
 const header='#version 300 es\nprecision highp float;precision highp int;\n'
 const {program,loc}=link(header+`out vec2 uv0;void main(){
 vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv0=vec2(uv.x,.5+.5*uv.y);
 gl_Position=vec4(uv*2.-1.,0.,1.);}`,header+'out vec4 outDome;\n'+march.replace('varying vec2','in vec2').replace('gl_FragColor','outDome'))
 return {
  paint(sun:T.Vector3,cover:number,plume:number,mist:number){
    gl.useProgram(program);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
    gl.viewport(0,0,width,height);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
    gl.uniform1i(loc.field,2);gl.uniform1i(loc.steps,54)
    gl.uniform1f(loc.cover,cover);gl.uniform1f(loc.plume,plume);gl.uniform1f(loc.haze,mist)
    gl.uniform3f(loc.sun,sun.x,Math.abs(sun.y),sun.z)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
    gl.enable(gl.DEPTH_TEST)
  },
  dispose(){
    gl.deleteTexture(tex);gl.deleteTexture(plane);gl.deleteProgram(program);gl.deleteFramebuffer(fb)
  }
 }
}
