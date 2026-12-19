import type {ShaderMaterial,Vector3} from 'three'

// Local surface slopes join the existing water spectrum before the sun,
// sky, Fresnel and shallow-water rays are evaluated. One pass, no textures.
const normals = `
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
`
const tint = `
col*=1.-boatShadow*.79;
float floatCrestLight=max(boatCrest,0.);
col*=1.+.39*clamp(boatCrest,-1.,1.);
col+=vec3(.11,.18,.21)*min(1.,boatGlint)*mix(.09,1.,smoothstep(-.28,.25,sun.y))/max(.9,exposureHint);
col+=(vec3(.105,.157,.16)*boatFoam+vec3(.08,.14,.145)*floatCrestLight*floatCrestLight)
    *mix(.12,1.,smoothstep(-.28,.25,sun.y))/max(.9,exposureHint);
`

export function ripples(material:ShaderMaterial) {
  const centers=new Float32Array(20).fill(1000)
  const motion=new Float32Array(20)
  const previous=new Float32Array(15)
  const clock={value:0}
  Object.assign(material.uniforms,{rafts:{value:centers},raftMotion:{value:motion},raftTime:clock})
  const normal='float J=(1.-S.x)', color='float rim=(1.-smoothstep(.00045'
  const source=material.fragmentShader
  if(!source.includes(normal)||!source.includes(color))throw Error('Missing float shader anchor')
  material.fragmentShader='uniform vec4 rafts[5],raftMotion[5]; uniform float raftTime;\n'+
    source.replace(normal,normals+normal).replace(color,tint+color)
  return {
    begin(t:number){ clock.value=t; centers.fill(1000) },
    emit(i:number,p:Vector3,dt:number){
      const k=i*4,h=i*3
      centers[k]=p.x;centers[k+1]=p.z
      if(dt>0 && motion[k+3]){
        const a=1-Math.exp(-4.3*dt)
        const vx=(p.x-previous[h])/dt, vz=(p.z-previous[h+2])/dt
        const power=Math.min(1,Math.abs(p.y-previous[h+1])/dt*2.8+Math.hypot(vx,vz)*1.3)
        motion[k]+=(Math.max(-.55,Math.min(.55,vx))-motion[k])*a
        motion[k+1]+=(Math.max(-.55,Math.min(.55,vz))-motion[k+1])*a
        motion[k+2]+=(power-motion[k+2])*a
      } else {
        motion[k]=motion[k+1]=motion[k+2]=0
        motion[k+3]=1
      }
      previous[h]=p.x;previous[h+1]=p.y;previous[h+2]=p.z
    }
  }
}
