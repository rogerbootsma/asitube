// How long the graphics card works on each step of a frame. Off unless the
// speed test asks for it: normally the whole frame is timed at once.
export class Clock{
  on=false
  // When each part of the start was done, in seconds.
  log:string[]=['script '+(performance.now()/1000).toFixed(1)]
  note(name:string){this.log.push(name+' '+(performance.now()/1000).toFixed(1))}
  private free:WebGLQuery[]=[]
  private open:{name:string;query:WebGLQuery}[]=[]
  private sums:Record<string,[number,number]>={}
  private ext:{TIME_ELAPSED_EXT:number;GPU_DISJOINT_EXT:number}|null=null
  private gl?:WebGL2RenderingContext
  start(gl:WebGL2RenderingContext){this.gl=gl;this.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');this.on=Boolean(this.ext);this.sums={}}
  run(name:string,step:()=>void){
    if(!this.on||!this.gl||!this.ext){step();return}
    const gl=this.gl,query=this.free.pop()??gl.createQuery()!
    gl.beginQuery(this.ext.TIME_ELAPSED_EXT,query);step();gl.endQuery(this.ext.TIME_ELAPSED_EXT)
    this.open.push({name,query})
  }
  // Collect what has been answered. Mean milliseconds per frame for each step.
  read(frames:number){
    const gl=this.gl
    if(gl)while(this.open.length&&gl.getQueryParameter(this.open[0].query,gl.QUERY_RESULT_AVAILABLE)){
      const {name,query}=this.open.shift()!,sum=this.sums[name]??=[0,0]
      sum[0]+=gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6;sum[1]++
      this.free.push(query)
    }
    return {left:this.open.length,ms:Object.fromEntries(Object.entries(this.sums).map(([k,v])=>[k,v[0]/frames]))}
  }
}
export const clock_=new Clock()
