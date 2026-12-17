import * as T from 'three'

// Height field and analytic slope. Fine ripples perturb the reflected sky.
export function ocean(eco: boolean) {
  return new T.ShaderMaterial({
    uniforms: { atmosphere: { value: 0 }, time: { value: 0 }, drop: { value: 0 }, eco: { value: eco } },
    vertexShader: `
      uniform float time,drop,atmosphere;
      varying vec3 pos;
      varying vec2 slope;
      void wave(inout vec3 p,vec2 k,float rate,float amp){
        float phase=dot(k,position.xz)+time*rate;
        p.y+=amp*sin(phase);
        p.xz+=normalize(k)*(.63*amp*cos(phase));
        slope+=amp*k*cos(phase);
      }
      void main(){
        pos=position; slope=vec2(0.);
        wave(pos,vec2(.55,1.6),1.2,.095);
        wave(pos,vec2(-1.3,2.1),1.65,.066);
        wave(pos,vec2(2.4,1.),2.1,.035);
        if(atmosphere>0.){
          wave(pos,vec2(.31,.77),1.54,.41);
          wave(pos,vec2(-.65,.83),1.81,.25);
          wave(pos,vec2(1.4,1.63),2.5,.087);
        }
        gl_Position=projectionMatrix*vec4(pos.x,pos.y+drop*pos.z,pos.z,1.);
      }`,
    fragmentShader: `
      uniform float time,drop,atmosphere;
      uniform bool eco;
      varying vec3 pos;
      varying vec2 slope;
      void main(){
        vec3 view=normalize(-pos);
        vec2 s=slope;
        s+=.085*sin(pos.zx*vec2(4.,2.2)+time*1.63+sin(pos.xz*1.83));
        if(!eco) {
          s+=.065*sin(pos.xz*vec2(3.1,9.)+time+sin(pos.zx*5.));
          s+=.045*sin(pos.zx*vec2(17.,6.)-time*2.4);
        }
        vec3 n=normalize(vec3(-s.x,1.,-s.y));
        vec3 ray=reflect(-view,n);
        float fr=pow(1.-clamp(dot(view,n),0.,1.),4.);
        float sun=max(0.,dot(ray,normalize(vec3(drop>0.?.21:.68,drop>0.?.11:.19,-1.))));
        vec3 water=mix(vec3(.01,.21,.31),vec3(.035,.67,.68),smoothstep(.0,.6,ray.y));
        vec3 sky=mix(vec3(.78,.78,.70),vec3(.24,.57,.79),smoothstep(0.,.78,ray.y));
        vec3 col=mix(water,sky,fr*.81)+vec3(1.,.75,.4)*(.37*pow(sun,18.)+2.*pow(sun,240.)+4.*pow(sun,880.));
        float shallows=smoothstep(-32.,-4.,pos.z);
        col+=vec3(.01,.17,.13)*shallows*(1.-fr);
        col=mix(col,vec3(.93,.73,.6),.32*smoothstep(29.,96.,-pos.z));
        if(atmosphere>0.){
          vec3 moon=normalize(vec3(drop>0.?-.21:-.76,drop>0.?.043:.29,-1.));
          float glint=max(0.,dot(ray,moon));
          float foam=smoothstep(-1.88,-1.59,pos.y+.17*sin(pos.x*8.+pos.z*6.+time));
          vec3 depths=mix(vec3(.006,.034,.081),vec3(.038,.22,.28),smoothstep(-2.75,-1.7,pos.y));
          vec3 clouds=mix(vec3(.25,.39,.56),vec3(.035,.05,.15),smoothstep(.0,.6,ray.y));
          col=mix(depths,clouds,fr)+vec3(.62,.83,1.)*(.34*pow(glint,13.)+1.12*pow(glint,91.));
          col+=vec3(.39,.55,.62)*foam*(.42+.58*abs(sin(pos.z*11.+pos.x*17.+time)));
          col=mix(col,vec3(.16,.22,.33),smoothstep(17.,95.,-pos.z)*.73);
        }
        gl_FragColor=vec4(col,1.);
      }`,
  })
}
