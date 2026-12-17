import * as T from 'three'
import { batch, finish, line, mesh, paint, random, room, sky, spline, type Stage } from '../stage'
import { ocean } from '../shaders/ocean'
import { LoopSubdivision, trimCage, type XYZ } from '../geometry/LoopSubdivision'

function teak() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')!,
    rand = random()
  ctx.fillStyle = '#422117'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 16; i++) {
    const x = i * 32
    ctx.fillStyle = 'hsl(' + (24 + rand() * 5) + ' 52% ' + (42 + rand() * 13) + '%)'
    ctx.fillRect(x, 0, 30, 512)
    for (let j = 0; j < 90; j++) {
      ctx.fillStyle = j % 3 ? '#57281523' : '#ffd59631'
      ctx.fillRect(x + rand() * 29, rand() * 512, rand() * 1.5, rand() * 130)
    }
    ctx.fillStyle = '#442116'
    ctx.fillRect(x, Math.floor(rand() * 500), 31, 2)
  }
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(3, 2)
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return finish(new T.MeshPhongMaterial({ map, shininess: 24 }), 'deck')
}

// A single batch of narrow ribbons. Each seed controls wind, depth and speed.
function squall(scene: T.Scene) {
  const points: number[] = [],
    randomSeed = random(35)
  for (let i = 0; i < 720; i++) {
    const seed = randomSeed()
    for (const [x, y] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 0],
      [1, 1],
      [-1, 1],
    ])
      points.push(x, y, seed)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const rain = mesh(
    scene,
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { time: { value: 0 }, eco: { value: false } },
      vertexShader: `
    uniform float time,aspect;
    varying float alpha;
    void main(){
      float seed=position.z;
      float z=fract(seed*213.2);
      float t=time*(.69+.66*z);
      float y=fract(seed-t)*2.18-1.09;
      float len=position.y*(.023+.083*z);
      float wind=.34+.067*sin(time*.8);
      float x=fract(seed*82.51-(t*.34-.055*cos(time*.8))/aspect)*2.18-1.09;
      gl_Position=vec4(x+(position.x*(.00085+.001*z)+len*wind)/aspect,y+len,-.999,1.);
      alpha=(.15+.37*z)*(1.-position.y);
    }`,
      fragmentShader: `varying float alpha; void main(){gl_FragColor=vec4(.71,.86,1.,alpha);}`,
    }),
  )
  rain.renderOrder = 20
  rain.frustumCulled = false
  return rain
}

export function Yacht(): Stage {
  const { scene, animate, light, fill } = room(0xffedcd, 0xffddb5)
  const skyLight = sky(
    scene,
    `
    if(atmosphere>0.){
      // A moonlit break in a layered cloud bank. No flashing lightning.
      vec2 m=p-vec2(drop>0.?-.21:-.76,drop>0.?.043:.29);
      float d=length(m);
      vec2 q=p*vec2(2.4,6.6)+vec2(time*.047,0.);
      float cloud=fbm(q+fbm(q*.64)*1.3);
      float ridge=fbm(q*1.72+vec2(time*.019,cloud));
      float cover=smoothstep(.22,.78,cloud+.21*ridge-.25*exp(-d*7.));
      vec3 silver=vec3(.54,.77,1.);
      vec3 night=mix(vec3(.17,.28,.44),vec3(.012,.025,.089),smoothstep(.0,.54,p.y));
      night+=silver*(.64*exp(-d*6.)+1.-smoothstep(.041,.045,d*(drop>0.?1.9:1.)));
      vec3 vapor=mix(vec3(.16,.22,.34),vec3(.023,.026,.076),smoothstep(.28,.65,ridge));
      vapor+=silver*.29*exp(-d*4.6)*(1.-cover);
      gl_FragColor=vec4(mix(night,vapor,cover),1.);
      return;
    }
    vec3 col=mix(vec3(1.,.81,.61),vec3(.08,.47,.74),smoothstep(-.03,.54,p.y));
    vec2 q=vec2(3.,11.)*p+vec2(time*.013,0.);
    float clouds=fbm(q+fbm(q*.8)) * 1.65;
    col=mix(col,vec3(1.,.92,.81),.69*smoothstep(.82,1.15,clouds));
    float d=distance(p,vec2(drop>0.?.21:.68,drop>0.?.11:.19));
    col+=vec3(1.,.77,.44)*(.75*exp(-d*7.)+1.-smoothstep(.044,.048,d));
  `,
  )
  const mat = ocean(false)
  const rain = squall(scene)
  const lantern = new T.PointLight(0xff9a47, 1.17, 3.8)
  lantern.position.set(0, -0.52, -4.32)
  scene.add(lantern)
  const plane = (steps: number) =>
    new T.PlaneGeometry(190, 100, steps * 2, steps).rotateX(-Math.PI / 2).translate(0, -2.3, -50)
  const high = mesh(scene, plane(165), mat),
    low = mesh(scene, plane(72), mat)
  const brass = finish(paint(0xffbf55, 82), 'chrome'),
    wood = paint(0x85391f, 46)
  const profile: XYZ[] = [
    [2.45, -1.29, 0.5],
    [2.5, -1.31, -2],
    [2.19, -1.31, -4],
    [1.68, -1.28, -4.95],
    [0, -1.26, -5.24],
  ]
  const rim = profile.concat(
    profile
      .slice(0, -1)
      .reverse()
      .map(([x, y, z]): XYZ => [-x, y, z]),
  )
  const hull: number[] = [],
    indices: number[] = [],
    deck: number[] = [],
    uv: number[] = [],
    fan: number[] = []
  deck.push(0, -1.3, 0)
  uv.push(0.5, 0)
  spline(rim, 80).forEach(({ x, y, z }, i) => {
    deck.push(x, y, z)
    uv.push(x / 5 + 0.5, -z / 5)
    if (i) fan.push(0, i, i + 1)
    for (let j = 0; j < 5; j++) {
      const s = 1 - 0.018 * j * j
      hull.push(x * s, y - j * 0.32, z * s)
      const k = i * 5 + j
      if (i && j) indices.push(k - 6, k - 5, k, k - 6, k, k - 1)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(hull, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  wood.side = T.DoubleSide
  mesh(scene, g, wood)
  const floor = new T.BufferGeometry()
  floor.setAttribute('position', new T.Float32BufferAttribute(deck, 3))
  floor.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  floor.setIndex(fan)
  floor.computeVertexNormals()
  mesh(scene, floor, teak())
  line(scene, rim, 0.091, wood)
  for (const offset of [0.42, 0.85])
    line(
      scene,
      rim.map(([x, y, z]) => [x, y + offset, z]),
      offset > 0.5 ? 0.034 : 0.014,
      brass,
    )
  line(
    scene,
    rim.map(([x, y, z]) => [x, y + 0.91, z]),
    0.048,
    wood,
  )
  const posts = batch(),
    rod = new T.CylinderGeometry(0.019, 0.024, 0.87, 12)
  spline(rim, 18).forEach(({ x, y, z }) => posts.add(rod, 0xd78f32, x, y + 0.43, z, 1, 1, 1))
  mesh(
    scene,
    posts.geometry(),
    finish(new T.MeshPhongMaterial({ vertexColors: true, shininess: 90 }), 'chrome'),
  )
  const seats = batch(),
    cushion = LoopSubdivision(trimCage(), 1)
  for (const s of [-1, 1]) {
    seats.add(cushion, 0x85391f, 1.46 * s, -1.17, -2.14, 1.38, 0.26, 1.48)
    seats.add(cushion, 0xffefc9, 1.46 * s, -0.98, -2.14, 1.34, 0.26, 1.42)
    seats.add(cushion, 0xffefc9, 1.46 * s, -0.73, -1.62, 1.36, 0.74, 0.26, 0, 0, 0.15)
    seats.add(cushion, 0x137581, 1.46 * s, -0.56, -1.46, 1.29, 0.047, 0.038, 0, 0, 0.15)
    seats.add(cushion, 0x137581, 1.5 * s, -0.65, -1.87, 0.55, 0.49, 0.23, s * 0.21)
    seats.add(cushion, 0xffefc9, 1.5 * s, -0.65, -1.87, 0.59, 0.056, 0.25, s * 0.21)
  }
  mesh(scene, seats.geometry(), new T.MeshPhongMaterial({ vertexColors: true }))
  const islands = batch(),
    rand = random(21),
    rock = new T.SphereGeometry(1, 12, 6),
    trunk = new T.BoxGeometry(0.24, 1, 0.24)
  for (const side of [-1, 1]) {
    const center = side * 32
    for (let j = 0; j < 6; j++)
      islands.add(rock, 0x215060, center - 11 + j * 4, -2.7, -49, 7, 1.3 + rand() * 2.6, 5)
    for (let i = 0; i < 9; i++) {
      const x = center + rand() * 21 - 10,
        h = 2.7 + rand() * 4.7,
        a = rand() * 0.5 - 0.25
      islands.add(trunk, 0x163746, x, h / 2 - 1, -45, 1, h, 1, a)
      for (let j = 0; j < 8; j++)
        islands.add(
          rock,
          0x12464a,
          x - h * Math.sin(a) * 0.5 + Math.cos(j * 0.8),
          h - 1 + rand() * 0.54,
          -45,
          1.47,
          0.135,
          0.38,
          (j % 2 ? 1 : -1) * (0.18 + rand() * 0.45),
          j * 0.84,
        )
    }
  }
  const shore = mesh(scene, islands.geometry(), new T.MeshBasicMaterial({ vertexColors: true }))
  return {
    scene,
    update(f) {
      animate(f)
      const storm = f.atmosphere === 1
      mat.uniforms.atmosphere.value = skyLight.atmosphere.value = storm ? 1 : 0
      rain.visible = storm
      rain.material.uniforms.time.value = f.t
      rain.geometry.setDrawRange(0, 6 * (f.eco ? 230 : 720))
      lantern.visible = storm
      fill.color.setHex(storm ? 0x7394ca : 0xffedcd)
      fill.intensity = storm ? 0.56 : 1.5
      light.color.setHex(storm ? 0x9acaee : 0xffddb5)
      light.intensity = storm ? 0.65 : 2.1
      shore.material.color.setHex(storm ? 0x6577a9 : 0xffffff)
      skyLight.eco.value = f.eco
      const narrow = f.aspect < 1.16
      const drop =
        (mat.uniforms.drop.value =
        skyLight.drop.value =
          narrow ? (storm ? 0.109 : 0.165) : 0)
      shore.scale.set(narrow ? f.aspect * 0.6 : 1, narrow ? 0.72 : 1, 1)
      shore.position.y = -drop * 46
      // Displacement is in the shader. Keep the wide ocean visible across aspect ratios.
      high.frustumCulled = low.frustumCulled = false
      mat.uniforms.time.value = skyLight.time.value = f.t
      mat.uniforms.eco.value = low.visible = f.eco
      high.visible = !f.eco
    },
  }
}
