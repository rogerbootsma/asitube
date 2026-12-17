import { wildCast } from './WildCast'
import * as T from 'three'
import { finish, glow, line, mesh, paint, type Frame } from '../stage'

// Alternate ASIVatars can replace this factory without owning the camera, player
// or clock. Hands attach to the wheel. The stage owns disposal of all geometry.
export type DriverFactory = (
  scene: T.Scene,
  wheel: T.Group,
  trim: T.BufferGeometry,
) => (frame: Frame) => void
export const chauffeur: DriverFactory = (scene, wheel, trim) => {
  const driver = new T.Group(),
    torso = new T.Group(),
    head = new T.Group()
  scene.add(driver)
  driver.add(torso, head)
  const sphere = new T.SphereGeometry(1, 28, 18),
    sleeve = new T.CylinderGeometry(0.8, 1, 1, 16)
  const ivory = finish(paint(0xf6e4c4, 67), 'paint'),
    rubber = paint(0x101523, 19)
  const gold = finish(paint(0xffbb65, 90), 'chrome'),
    metal = finish(paint(0xd0e1ea, 92), 'chrome')
  const glass = finish(paint(0x050c1b, 90), 'paint'),
    lit = glow(0xffcb69),
    light = glow(0xa6f6ff)
  mesh(head, sphere, ivory, 0, 0, 0, 1.04, 0.91, 0.92)
  mesh(head, sphere, gold, 0, -0.015, 0.33, 1.02, 0.755, 0.7)
  mesh(head, sphere, glass, 0, -0.015, 0.36, 1.01, 0.71, 0.695)
  // Recessed rear vent, nameplate and porcelain shell seam.
  mesh(head, trim, rubber, 0, -0.1, -0.887, 0.74, 0.455, 0.11)
  for (let i = -1; i <= 1; i++)
    mesh(head, trim, i ? metal : lit, 0, -0.1 + i * 0.113, -0.95, 0.49, 0.032, 0.02)
  mesh(head, new T.TorusGeometry(0.924, 0.019, 8, 64), gold, 0, 0, 0).scale.set(1.134, 0.991, 1)
  line(
    head,
    [
      [-0.155, -0.215, 1],
      [0, -0.28, 1],
      [0.155, -0.215, 1],
    ],
    0.021,
    lit,
  )
  const eyes = [-1, 1].map((s) => {
    for (const [x, r, m] of [
      [0.98, 0.389, rubber],
      [1.045, 0.332, gold],
      [1.14, 0.244, ivory],
      [1.218, 0.133, rubber],
      [1.25, 0.089, light],
    ] as const)
      mesh(head, sphere, m, s * x, 0, 0, 0.135, r, r)
    return mesh(head, sphere, light, s * 0.32, 0.09, 1.026, 0.073, 0.173, 0.058)
  })
  torso.position.y = -1.63
  mesh(torso, sphere, rubber, 0, -0.33, 0, 1.385, 0.95, 0.82)
  mesh(torso, sphere, ivory, 0, -0.33, -0.105, 1.29, 0.89, 0.77)
  for (let i = 0; i < 5; i++)
    mesh(torso, sphere, i % 2 ? gold : rubber, 0, 0.46 + i * 0.102, 0, 0.45, 0.117, 0.45)

  const up = new T.Vector3(0, 1, 0),
    delta = new T.Vector3()
  function link(mat: T.Material, r: number) {
    const part = mesh(driver, sleeve, mat)
    return (a: T.Vector3, b: T.Vector3) => {
      delta.subVectors(b, a)
      part.position.lerpVectors(a, b, 0.5)
      part.scale.set(r, delta.length(), r)
      part.quaternion.setFromUnitVectors(up, delta.normalize())
    }
  }
  const arms = [-1, 1].map((s) => {
    const shoulder = mesh(torso, sphere, ivory, s * 1.14, -0.095, 0, 0.49, 0.48, 0.48)
    mesh(torso, sphere, gold, s * 1.29, -0.09, 0.135, 0.39, 0.39, 0.39)
    const elbow = mesh(driver, sphere, rubber, 0, 0, 0, 0.31, 0.31, 0.31)
    const hand = new T.Group()
    wheel.add(hand)
    hand.position.set(s * 0.23, 0.125, 0.006)
    hand.rotation.z = s * 0.48
    mesh(hand, trim, rubber, 0, 0, 0.018, 0.091, 0.119, 0.06)
    for (let i = -1; i <= 2; i++)
      mesh(hand, trim, ivory, 0, (i - 0.5) * 0.027, 0.023, 0.084, 0.023, 0.052)
    mesh(hand, sphere, gold, -s * 0.039, -0.026, 0.041, 0.019, 0.04, 0.021).rotation.z = s * 0.55
    const upper = link(metal, 0.24),
      lower = link(ivory, 0.25)
    const a = new T.Vector3(),
      b = new T.Vector3()
    return (visible: boolean) => {
      hand.visible = elbow.visible = visible
      if (!visible) return
      driver.worldToLocal(shoulder.getWorldPosition(a))
      driver.worldToLocal(hand.getWorldPosition(b))
      elbow.position.lerpVectors(a, b, 0.45)
      elbow.position.y -= 0.68
      elbow.position.x -= 0.15
      upper(a, elbow.position)
      lower(elbow.position, b)
    }
  })
  // Capture robot-only nodes before any asynchronous animal meshes arrive.
  const machine = [...driver.children]
  const animals = wildCast(scene, driver, head, wheel)
  let last = 0,
    start = -10,
    next = 17,
    look = false
  return (f) => {
    driver.visible = f.viewer && f.ride?.seat !== 1
    if (last !== f.glance) {
      last = f.glance
      start = f.t
      next = f.t + 17
      look = f.reduced && !look
    }
    if ((!f.actor || f.actor === 'robot') && !f.reduced && f.t > next) {
      start = f.t
      next = f.t + 22
    }
    const elapsed = f.t - start
    const smooth = T.MathUtils.smoothstep
    const turn = f.reduced ? Number(look) : smooth(elapsed, 0, 0.68) * (1 - smooth(elapsed, 1.94, 2.77))
    const wink = f.reduced ? 0 : smooth(elapsed, 1, 1.14) * (1 - smooth(elapsed, 1.29, 1.44))
    const a = f.reaction
    driver.position.set(-0.34 * 0.97 * f.aspect, -0.182, -0.84)
    driver.scale.setScalar(0.086 * Math.min(1, f.aspect * 1.37))
    if (scene.userData.seated) {
      driver.position.set(-0.414, 1.221, 0.092)
      driver.scale.setScalar(0.102)
    }
    torso.rotation.y = -0.61 * turn
    head.position.set(0.49 * turn, -0.052 * wink + a.rise * 0.6, 0.12 * turn)
    head.rotation.set(
      -0.23 * turn + 0.16 * wink + a.pitch,
      T.MathUtils.lerp(2.86 - 0.16 * f.bend, Math.atan(0.34 * f.aspect), turn),
      0.12 * turn + a.roll,
      'YXZ',
    )
    eyes[0].scale.y = 0.187 * a.eyes * (1 - 0.89 * wink)
    eyes[1].scale.y = 0.187 * a.eyes
    animals(f)
    const robot = !f.actor || f.actor === 'robot'
    for (const node of machine) node.visible = robot
    arms.forEach((arm) => arm(driver.visible && robot))
  }
}
