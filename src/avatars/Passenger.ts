import * as T from 'three'
import { finish, glow, line, mesh, paint, type Frame } from '../stage'

// Optional front-seat guest. Responds only to the local greeting control.
export function passenger(scene: T.Scene, trim: T.BufferGeometry) {
  const body = new T.Group(),
    head = new T.Group(),
    shoulders = new T.Group()
  scene.add(body)
  body.add(head, shoulders)
  const enamel = finish(paint(0x17878b, 55), 'paint'),
    gold = finish(paint(0xf6c482, 68), 'chrome')
  const dark = paint(0x091220, 40),
    light = glow(0xffdb8a)
  const ball = new T.SphereGeometry(1, 18, 14)
  mesh(shoulders, ball, enamel, 0, -1.96, 0, 1.52, 0.98, 0.79)
  mesh(shoulders, ball, gold, 0, -1.01, 0, 0.4, 0.61, 0.41)
  mesh(head, trim, enamel, 0, 0, 0, 1.91, 1.55, 1.52)
  mesh(head, trim, gold, 0, 0, 0.59, 1.84, 1.22, 0.47)
  mesh(head, trim, dark, 0, 0, 0.66, 1.8, 1.135, 0.49)
  line(
    head,
    [
      [-1, 0, 0],
      [-0.83, 0.77, 0],
      [0, 0.94, 0],
      [0.83, 0.77, 0],
      [1, 0, 0],
    ],
    0.081,
    gold,
  )
  for (const s of [-1, 1]) {
    mesh(head, ball, dark, s, 0, 0, 0.19, 0.41, 0.42)
    mesh(head, ball, gold, 1.11 * s, 0, 0, 0.137, 0.292, 0.302)
    mesh(head, ball, light, 1.209 * s, 0, 0, 0.05, 0.139, 0.137)
    mesh(head, ball, light, 0.353 * s, 0.104, 0.896, 0.077, 0.156, 0.05)
  }
  const smile = line(
    head,
    [
      [-0.215, -0.201, 0.909],
      [0, -0.303, 0.907],
      [0.215, -0.201, 0.909],
    ],
    0.023,
    light,
  )
  let last = 0,
    start = -10,
    present = false,
    arrival = -10
  return (f: Frame) => {
    body.visible = f.viewer && f.passenger
    if (body.visible && !present && f.actor && f.actor !== 'robot') arrival = f.t
    present = body.visible
    if (!body.visible) return
    if (last !== f.hello) {
      last = f.hello
      start = f.t
    }
    const d = f.t - start
    const smooth = T.MathUtils.smoothstep
    const turn = f.reduced ? Number(last > 0) : smooth(d, 0, 0.56) * (1 - smooth(d, 2.52, 3.21))
    body.position.set(0.332 * f.aspect, -0.198, -0.84)
    body.scale.setScalar(0.078 * Math.min(1, f.aspect * 1.35))
    if (scene.userData.seated) {
      body.position.set(0.414, 1.214, 0.09)
      body.scale.setScalar(0.096)
    }
    shoulders.rotation.y = 0.56 * turn
    head.rotation.set(
      -0.19 * turn + 0.065 * Math.sin(6 * f.t),
      T.MathUtils.lerp(-2.87, -Math.atan(0.34 * f.aspect), turn),
      -0.12 * turn,
      'YXZ',
    )
    head.position.x = -0.57 * turn
    const age = f.t - arrival
    const meet = f.reduced ? 0 : smooth(age, 0, .56) * (1 - smooth(age, 1.65, 2.52))
    head.rotation.y += meet * 1.32
    head.rotation.x += meet * .08
    smile.scale.y = 1 + 0.09 * turn * Math.sin(19 * f.t)
  }
}
