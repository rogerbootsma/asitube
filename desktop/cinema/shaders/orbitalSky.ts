import * as T from 'three'
import { mesh, paint, type Frame } from '../stage'

// Intersect the actual sky ray with a unit sphere and a tilted dust disk.
// The expensive cloud detail only runs on pixels within the planet's limb.
export const gasGiant = `
  vec3 ray=normalize(dir);
  vec3 centre=ringCentre;
  float z=dot(ray,centre);
  vec3 offset=ray*z-centre;
  float radius=length(offset);
  float aa=clamp(fwidth(radius),.001,.05);
  if(z>0. && radius<2.6){
    vec3 pole=normalize(vec3(-.294,.94,-.106));
    vec3 sun=normalize(vec3(-.89,.51,.23));
    float depth=z-sqrt(max(0.,1.-radius*radius));
    vec3 N=normalize(ray*depth-centre);
    float facing=max(0.,dot(N,sun));
    vec3 haze=vec3(.39,.67,1.)*(.22+.78*facing);
    col+=haze*(.49*exp(-abs(radius-1.)*53.)+.105*exp(-abs(radius-1.)*7.));
    if(radius<1.+aa){
      float latitude=dot(N,pole);
      vec3 east=normalize(cross(pole,vec3(0.,0.,1.)));
      float longitude=atan(dot(N,east),dot(N,cross(pole,east)));
      float wind=time*(.055+.013*sin(23.*latitude));
      vec2 uvCloud=vec2(4.*(longitude+wind),latitude*31.);
      float storm=fbm(uvCloud*.55+fbm(uvCloud*.24)*1.6);
      float stripe=uvCloud.y+storm*1.85+.22*sin(uvCloud.x*1.4);
      float cloud=fbm(vec2(.6*uvCloud.x,stripe*2.7));
      float band=.42+.25*sin(1.47*stripe)+.13*sin(3.43*stripe)+.36*(cloud-.45);
      vec3 gas=mix(vec3(.32,.43,.58),vec3(.98,.62,.34),smoothstep(.2,.62,band));
      gas=mix(gas,vec3(1.,.92,.76),smoothstep(.52,.96,band+.42*storm));
      gas*=.84+.27*cloud+.09*sin(11.*stripe);
      float d=-latitude/dot(sun,pole);
      float shadow=length(N+sun*d);
      float eclipse=step(0.,d)*smoothstep(1.21,1.28,shadow)*(1.-smoothstep(2.,2.08,shadow));
      vec3 world=gas*(vec3(.065,.085,.15)+pow(facing,.62)*(1.-.56*eclipse));
      world+=haze*pow(1.-clamp(dot(N,-ray),0.,1.),3.)*1.55;
      col=mix(col,world,1.-smoothstep(1.-aa,1.+aa,radius));
    }
    float incidence=dot(ray,pole);
    float dRing=dot(centre,pole)/(abs(incidence)<.0001?.0001:incidence);
    vec3 ring=ray*dRing-centre;
    float r=length(ring);
    if(dRing>0. && r>1.17 && r<2.22 && (radius>=1. || dRing<depth)){
      float shadow=length(ring-sun*min(0.,dot(ring,sun)));
      float lit=smoothstep(.94,1.06,shadow);
      float grains=noise(vec2(69.*r,1.))*.29+.49+.065*sin(165.*r);
      float belt=smoothstep(1.18,1.38,r)*(1.-smoothstep(2.06,2.2,r));
      belt*=.12+.88*smoothstep(.017,.036,abs(r-1.76));
      vec3 dust=mix(vec3(.97,.78,.58),vec3(.65,.75,.9),smoothstep(1.64,1.89,r));
      col=mix(col,dust*(.12+.88*lit)*(.78+.36*grains),belt*grains);
    }
  }
`

// Each rock traverses a straight path in world space. Perspective provides
// the acceleration as it passes. Reuse the same three meshes on every orbit.
export function asteroidPasses(scene: T.Scene) {
  const rocks = [0, 1, 2].map((i) => {
    const sphere = new T.SphereGeometry(1, 19, 13)
    const geometry = sphere.toNonIndexed()
    sphere.dispose()
    const points = geometry.attributes.position
    for (let j = 0; j < points.count; j++) {
      const x = points.getX(j), y = points.getY(j), z = points.getZ(j)
      const radius = 1 + .14 * Math.sin(4*x + 7*y + i) * Math.cos(5*z - y)
        + .08 * Math.sin(11*y - 17*z + i) + .05 * Math.cos(27*x + 13*z)
      points.setXYZ(j, x*radius, y*radius*.68, z*radius*.81)
    }
    geometry.computeVertexNormals()
    const rock = mesh(scene, geometry, paint(0x73645e, 6))
    rock.name = 'Orbital debris ' + i
    return rock
  })
  return (f: Frame) => {
    for (const [i, rock] of rocks.entries()) {
      const clock = f.t + 3.7 - 12.4*i
      const cycle = Math.floor(clock / 39)
      const age = clock - cycle*39
      rock.visible = !f.reduced && !f.twilight && !f.watching && age < 8 && (!f.eco || i !== 2)
      if (!rock.visible) continue
      const sign = (cycle + i) % 2 ? -1 : 1
      const depth=50-age*6.1
      rock.position.set(sign * (5.7 + 1.4*i), .126*depth + 3.2 + i*.74, -depth)
      rock.scale.setScalar((.54 - .09*i) * T.MathUtils.smoothstep(age, 0, 1.6))
      rock.rotation.set(age*.51, i+age*.64, cycle+age*.25)
    }
  }
}
