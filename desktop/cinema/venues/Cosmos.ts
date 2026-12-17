import * as T from 'three'
import { orbitPoint, orbitSize } from '../orbits'
import { batch, dust, finish, glow, half, line, mesh, paint, room, sky, type Stage } from '../stage'

export function Cosmos(): Stage {
  const { scene, animate, trim } = room(0xa6bef4, 0xb6f8ff)
  const air = sky(
    scene,
    `
    vec2 uv=p*3.+vec2(.004*time,0.);
    float cloud=fbm(uv);
    float ridge=fbm(uv*1.7+vec2(cloud*3.,.012*time));
    float veil=fbm(uv*6.+ridge*2.);
    float band=abs(p.y-p.x*.34+.21*sin(p.x*3.)+ridge*.36-.28);
    float ribbon=exp(-band*5.);
    vec3 col=vec3(.014,.019,.082)+mix(vec3(.03,.46,.88),vec3(.81,.18,.63),
      smoothstep(-.4,.7,p.x))*pow(cloud*1.5,3.)*ribbon;
    col+=vec3(.72,.58,.55)*smoothstep(.42,.82,veil)*exp(-band*11.);
    col*=.47+.71*smoothstep(.22,.51,ridge);
  `,
  )
  const stars = dust(scene, 4800, 0xaccfff, 1.4)
  const drift = dust(scene, 240, 0xa9dfff, 2.1, true)
  const deck = paint(0x192139, 60),
    glowBlue = glow(0x79f6ff)
  mesh(scene, new T.BoxGeometry(15, 0.4, 6), deck, 0, -1.96, -2)
  const truss = batch(),
    bar = new T.BoxGeometry()
  const floor = batch(),
    ribs = new T.Group()
  scene.add(ribs)
  for (const side of [-1, 1]) {
    const x = side * 4.85
    for (const offset of [0, 0.45]) truss.add(bar, 0x334363, x + side * offset, 0, -5, 0.15, 6, 0.22)
    for (let i = 0; i < 10; i++)
      truss.add(
        bar,
        0x617997,
        x + 0.225 * side,
        -2.7 + 0.6 * i,
        -5,
        0.74,
        0.1,
        0.18,
        i % 2 ? 0.91 : -0.91,
      )
    line(
      ribs,
      [
        [x - side * 0.12, -3, -5],
        [x - side * 0.12, 3, -5],
      ],
      0.023,
      glowBlue,
    )
    mesh(scene, trim, deck, side * 1.52, -1.04, -1.98, 1.05, 0.64, 0.59)
    for (let i = 0; i < 6; i++)
      floor.add(bar, 0x53b4cd, side * (0.21 + i * 0.44), -1.752, -3.5, 0.015, 0.013, 3)
  }
  for (let j = 0; j < 5; j++) floor.add(bar, 0x357897, 0, -1.752, -4.8 + j * 0.42, 9, 0.013, 0.012)
  mesh(scene, floor.geometry(), new T.MeshBasicMaterial({ vertexColors: true }))
  mesh(ribs, truss.geometry(), new T.MeshPhongMaterial({ vertexColors: true }))
  mesh(scene, trim, glowBlue, 0, -1.74, -4.93, 11, 0.05, 0.06)
  const arch = finish(paint(0x687a9c, 88), 'chrome')
  for (const s of [-1, 1]) {
    const path: [number, number, number][] = [
      [s * 4.6, -2.86, -5],
      [s * 4.3, -1.96, -5],
      [s * 4.3, 1.53, -5],
      [s * 3.85, 2.44, -5],
      [s * 2.15, 2.84, -5],
      [0, 2.86, -5],
    ]
    line(ribs, path, 0.12, arch)
    line(
      ribs,
      path.map(([x, y, z]) => [x, y, z + 0.12]),
      0.015,
      glowBlue,
    )
  }
  const nodes = new T.InstancedMesh(new T.TorusGeometry(1, 0.125, 6, 24), glow(0xffffff), orbitSize)
  const cores = new T.InstancedMesh(new T.SphereGeometry(0.57, 8, 6), paint(0xffffff), orbitSize)
  nodes.frustumCulled = cores.frustumCulled = false
  scene.add(nodes, cores)
  const matrix = new T.Matrix4(),
    tint = new T.Color()
  const hits: { x: number; y: number; key: string }[] = []
  let aspect = 1,
    lastKey: string | null = null,
    entered = 0
  return {
    scene,
    update(f) {
      animate(f)
      air.time.value = f.t
      air.eco.value = f.eco
      stars.geometry.setDrawRange(0, f.eco ? 1600 : 4800)
      drift.position.y = Math.sin(f.t * 0.13) * 0.4
      drift.rotation.z = f.t * 0.009
      aspect = f.aspect
      ribs.scale.x = aspect * (aspect < 1.6 ? 0.537 : 0.5)
      if (lastKey !== f.selected) {
        entered = f.t
        lastKey = f.selected
      }
      const progress = f.t === 0 || !lastKey ? 1 : Math.min(1, (f.t - entered) * 2)
      const group = f.orbit
      hits.length = nodes.count = cores.count = group.length
      nodes.visible = cores.visible = !!group.length
      group.forEach(({ ring, film: { video_key: key } }, i) => {
        const active = key === f.selected
        const { x, y, depth } = orbitPoint(i, group.length, ring, aspect, f.t)
        const size = (active ? 0.048 : 0.036) * half * depth * (0.72 + 0.28 * progress)
        matrix
          .makeScale(size, size, size)
          .setPosition(x * half * depth * aspect, y * half * depth, -depth)
        tint.setHSL((ring * 0.22 + 0.5) % 1, 0.92, active ? 0.97 : 0.66)
        nodes.setMatrixAt(i, matrix)
        cores.setMatrixAt(i, matrix)
        nodes.setColorAt(i, tint)
        cores.setColorAt(i, tint)
        hits[i] = { x, y, key }
      })
      for (const layer of [nodes, cores]) {
        layer.instanceMatrix.needsUpdate = true
        if (layer.instanceColor) layer.instanceColor.needsUpdate = true
      }
    },
    pick(x, y) {
      let best = 0.078,
        key = null
      for (const h of hits) {
        const distance = Math.hypot((h.x - x) * aspect, h.y - y)
        if (distance < best) {
          key = h.key
          best = distance
        }
      }
      return key
    },
  }
}
