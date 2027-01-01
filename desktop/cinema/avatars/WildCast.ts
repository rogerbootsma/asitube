import { isProduce } from '../produce'
import * as T from 'three'
import { mesh, paint, type Frame } from '../stage'
import { coat } from './Coat'
import { fetchActor } from './localCast'
import { animalLife } from './life'
import { rearview } from './Rearview'

// Measured eye centres, globe radii, ear hinges and nose depths, in the
// individual unscaled head packs. X is mirrored for the opposite side.
const landmarks: Record<string, { eyes: number[]; ears: number[] }> = {
  tiger: { eyes: [.342, .065, .435, .113], ears: [.58, .54, -.17, 1.18] },
  dog: { eyes: [.208, .097, .353, .114], ears: [.41, .43, .012, 1.27] },
  monkey: { eyes: [.255, .064, .491, .152], ears: [.595, .18, -.12, .79] },
  gorilla: { eyes: [.208, -.068, .421, .109], ears: [.51, -.085, -.05, .785] },
}
function animalBrightness(name: string) {
  return name === 'gorilla' ? 5.1 : name === 'dog' ? 2.4 : name === 'monkey' ? 1.25 : 1.55
}
async function decode(name: string) {
  const raw = await fetchActor(name)
  let offset = raw.indexOf(10) + 1
  const {
    parts,
    strands,
    pelt,
    neck,
  }: {
    neck?: boolean
    parts: [number, number, boolean, number, boolean?][]
    strands: number
    pelt?: number
  } = JSON.parse(new TextDecoder().decode(raw.slice(0, offset)))
  function take(n: number) {
    const a = raw.slice(offset, offset + n)
    offset += n
    return a
  }
  const root = new T.Group()
  root.name = name
  root.userData.face = landmarks[name]
  const rig = new T.Group()
  rig.name = name + '-body'
  rig.rotation.y = Math.PI
  rig.userData.tail = name !== 'gorilla'
  const frog = name === 'frog'
  const motions: ((value: number) => void)[] = []
  const maps: ImageBitmap[] = []
  try {
    for (const [count, faces, eye, bytes, full] of parts) {
      const coords = Float32Array.from(
        new Int16Array(take(count * 6).buffer),
        (n) => n / (full ? 2000 : 1e4),
      )
      const uv = Float32Array.from(new Uint16Array(take(count * 4).buffer), (n) => n / 65535)
      const normals = Float32Array.from(new Int8Array(take(count * 3).buffer), (n) => n / 127)
      const weights = take(count)
      const g = new T.BufferGeometry()
      const position = new T.BufferAttribute(coords.slice(), 3)
      g.setAttribute('position', position)
      g.setAttribute('normal', new T.BufferAttribute(normals, 3))
      g.setAttribute('uv', new T.BufferAttribute(uv, 2))
      if (full) {
        const blend = new Float32Array(count * 3)
        const turns = neck ? take(count) : null
        weights.forEach((v, i) => {
          blend[3 * i] = v / 255
          if (turns) blend[3 * i + 1] = turns[i] / 255
        })
        g.setAttribute('color', new T.BufferAttribute(blend, 3))
      } else if (frog) {
        const poses = [
          new Int8Array(3 * count),
          ...Array.from({ length: 5 }, () => new Int8Array(take(count * 3).buffer)),
        ]
        let previous = -1
        motions.push((phase) => {
          if (previous === phase) return
          previous = phase
          const k = Math.min(4, Math.floor(phase)),
            blend = phase - k,
            a = poses[k],
            b = poses[k + 1]
          for (let i = 0; i < coords.length; i++)
            position.array[i] = coords[i] + (a[i] + blend * (b[i] - a[i])) / 43
          position.needsUpdate = true
        })
      } else if (!eye) {
        const moving: number[] = []
        weights.forEach((v, i) => {
          if (v) moving.push(i)
        })
        let prev = 0
        motions.push((value) => {
          if (prev === value || !moving.length) return
          prev = value
          for (const i of moving) {
            // Weighted hinge shared with the groom, leaving the upper muzzle fixed.
            const angle = (value * 0.165 * weights[i]) / 255
            const c = Math.cos(angle),
              s = Math.sin(angle)
            const y = coords[i * 3 + 1] + 0.32,
              z = coords[i * 3 + 2] - 0.03
            position.array[i * 3 + 1] = c * y - s * z - 0.32
            position.array[i * 3 + 2] = s * y + c * z + 0.03
          }
          position.needsUpdate = true
        })
      }
      g.setIndex(new T.BufferAttribute(new Uint16Array(take(6 * faces).buffer), 1))
      const bitmap = await createImageBitmap(new Blob([take(bytes)], { type: 'image/webp' }), {
        imageOrientation: 'flipY',
      })
      const map = new T.Texture(bitmap)
      maps.push(bitmap)
      map.colorSpace = T.SRGBColorSpace
      const mat = paint(0xffffff, eye ? 92 : frog ? 43 : 6)
      map.anisotropy = 4
      map.userData.coat = true
      mat.userData.finish = full ? 12 : eye ? 10 : frog ? 11 : 9
      mat.map = map
      mat.side = T.DoubleSide
      mat.color.multiplyScalar(
        eye
          ? 1.64
          : full
            ? ({ gorilla: 2.55, monkey: 1.04, dog: 1.4, tiger: 1.15 } as Record<string, number>)[name]
            : animalBrightness(name),
      )
      mesh(full ? rig : root, g, mat).frustumCulled = false
    }
    const updateCoat = strands ? coat(root, take(strands * 19)) : null
    const updatePelt = pelt ? coat(rig, take(pelt * (neck ? 20 : 19)), true, neck) : null
    if (offset !== raw.length) throw Error('Invalid pack')
    if (neck) rig.userData.head = root
    return {
      root,
      rig,
      life: animalLife(),
      reflect: undefined as ReturnType<typeof rearview> | undefined,
      update: (n: number, eco = false) => {
        motions.forEach((move) => move(n))
        updateCoat?.(n, eco)
        updatePelt?.(0, eco)
      },
      close: () => maps.forEach((m) => m.close()),
    }
  } catch (e) {
    maps.forEach((m) => m.close())
    throw e
  }
}

export function wildCast(scene: T.Scene, driver: T.Group, robot: T.Group, wheel?: T.Group) {
  type Actor = Awaited<ReturnType<typeof decode>>
  const actors = new Map<string, Actor | null>()
  const seated = !!scene.userData.seated
  const seats: T.Group[] = []
  function guestSeat(index: number) {
    if (!seats[index]) {
      const row = new T.Group()
      const back = index > 0
      row.position.set(back ? (index === 1 ? -.357 : .357) : .414,
        back ? 1.183 : 1.221, back ? .918 : .092)
      row.scale.setScalar(back ? .094 : .102)
      seats[index] = row
      scene.add(row)
    }
    return seats[index]
  }
  let start = -2,
    hop = 0,
    index = 0
  const marks = seated
    ? [
        [0.05, 1.016, -0.518],
        [0.32, 1.102, 0.54],
        [0.02, 0.824, 0.53],
        [-0.288, 1.102, 0.54],
      ]
    : [
        [0.02, -0.4, -1.47],
        [0.31, -0.27, -0.72],
        [0, -0.32, -0.69],
        [-0.31, -0.27, -0.72],
      ]
  return (f: Frame) => {
    const ride = seated ? f.ride : undefined
    const riders = ride ? ride.guests.map((name, i) => ride.seat === i + 2 || isProduce(name) ? '' : name) : []
    const produced = !!f.actor && isProduce(f.actor)
    const choices = f.viewer ? [ride?.seat === 1 || produced ? '' : f.actor, f.frog ? 'frog' : '', ...riders] : []
    for (const name of choices) {
      if (!name || name === 'robot' || name === 'fox' || name === 'cat' || actors.has(name)) continue
      actors.set(name, null)
      decode(name)
        .then((actor) => {
          if (scene.userData.disposed) {
            actor.close()
            return
          }
          actor.root.visible = actor.rig.visible = false
          if (actor.rig.children.length) driver.add(actor.rig)
          ;(name === 'frog' ? scene : driver).add(actor.root)
          actors.set(name, actor)
          f.actorReady?.(name, true)
        })
        .catch(() => {
          if (!scene.userData.disposed) f.actorReady?.(name, false)
        })
    }
    robot.visible = !f.actor || f.actor === 'robot'
    for (const [name, actor] of actors) {
      if (!actor) continue
      const body = actor.root
      body.visible = actor.rig.visible = choices.includes(name)
      if (!body.visible) {
        actor.reflect?.()
        continue
      }
      if (name !== 'frog') {
        const place = riders.indexOf(name)
        const riding = place >= 0
        const base = riding ? guestSeat(place) : driver
        if (body.parent !== base) base.add(body, actor.rig)
        actor.rig.userData.row = ride ? !riding ? 1 : place === 0 ? 2 : 3 : 0
        if (riding) {
          actor.reflect?.(false)
          const life = actor.life(f)
          life.rest = life.sink = 0
          life.cinema *= .7
          body.userData.life = actor.rig.userData.life = life
          const inward = place === 1 ? -1 : 1
          body.scale.setScalar(name === 'monkey' ? 1.23 : name === 'gorilla' ? 1.24 : 1.13)
          body.position.set(life.sway, .28 + .05 * life.breath - life.cinema, .34 * life.cinema)
          body.rotation.set(.04 - life.pitch - .23 * life.cinema + .09 * life.nod,
            Math.PI + inward * (.21 + .45 * life.greeting) - life.scan - life.yaw,
            life.roll, 'YXZ')
          if (actor.rig.userData.head) body.translateZ(name === 'gorilla' ? .22 : .14)
          actor.update(0, f.eco)
          continue
        }
        if (seated && !actor.reflect) actor.reflect = rearview(scene, body)
        robot.visible = false
        const turn = robot.position.x / .49
        const life = actor.life(f, turn)
        body.userData.life = actor.rig.userData.life = life
        const steering = f.bend + life.wheel / .31
        if (wheel) wheel.rotation.z = -.31 * steering
        if (actor.rig.children.length) {
          for (const obj of actor.rig.children) {
            const m = (obj as T.Mesh<T.BufferGeometry, T.MeshPhongMaterial>).material
            m.userData.turn = Math.max(turn, life.greeting * .48)
            m.userData.steer = steering
          }
        }
        body.position.copy(robot.position)
        body.rotation.copy(robot.rotation)
        body.scale.setScalar(name === 'monkey' ? 1.23 : name === 'gorilla' ? 1.24 : 1.13)
        body.rotation.x +=
          name === 'monkey' ? -0.04 : name === 'dog' ? 0.072 : name === 'tiger' ? 0.026 : 0.08
        body.rotation.y +=
          (0.49 - Math.atan(0.34 * f.aspect)) * T.MathUtils.smoothstep(robot.position.x, 0, 0.49)
        const watching = seated ? life.cinema : 0
        const attention = watching * (1 - Math.max(turn, life.greeting))
        // The tall grooms and the dog's ears need a little more clearance
        // beneath the windshield frame than the tiger's crown.
        const depth = name === 'dog' ? 1.21 : name === 'monkey' ? 1.32 : name === 'gorilla' ? 1.23 : 1.04
        body.userData.recline = depth * watching
        body.position.y += .3 - depth * watching + .055 * turn
        body.position.z += .4 * watching
        body.rotation.x -= .249 * attention
        body.rotation.y = T.MathUtils.lerp(body.rotation.y, 2.96, attention)
        const { rest, breath, greeting, glance, nod } = life
        body.position.x += -.215 * rest + .26 * greeting + .085 * glance + life.sway
        body.position.y += .051 * breath - .084 * rest - .36 * life.sink - .075 * nod + .065 * glance + .079 * life.lift
        body.position.z += .12 * rest + .26 * life.sink - .025 * breath
        body.rotation.y -= life.yaw + life.scan + .4 * glance
        body.rotation.y = T.MathUtils.lerp(body.rotation.y, 1.45, greeting)
        // The robot can swivel through a much wider arc. For an animal,
        // turn through the chest and look back over the inside shoulder.
        const checkBack = T.MathUtils.smoothstep(turn, .15, 1) * (1 - greeting)
        body.rotation.y += .25 * checkBack
        body.rotation.x += .093 * checkBack
        body.position.x += .17 * checkBack
        body.position.z += .19 * checkBack
        body.rotation.x += -.15 * glance + .181 * nod - .134 * life.sink - life.pitch
        body.rotation.z += .112 * life.sink + life.roll - .083 * greeting + life.sway * .38
        // Project the muzzle past the throat, including when looking back.
        if (actor.rig.userData.head) body.translateZ(name === 'gorilla' ? 0.22 : 0.14)
        actor.update(f.mouth || 0, f.eco)
        actor.reflect?.()
        continue
      }
      if (f.reduced) start = -2
      const age = f.t - start
      if (hop !== f.hop || (!f.reduced && age > 5)) {
        index = (index + 1) % marks.length
        hop = f.hop || 0
        start = f.t
      }
      const a = marks[(index + marks.length - 1) % marks.length],
        b = marks[index]
      const u = f.reduced || f.t < start ? 1 : Math.min(1, (f.t - start) / 0.77)
      const step = T.MathUtils.smoothstep(u, 0.18, 0.89)
      const arc = 4 * step * (1 - step)
      body.position.set(
        (a[0] + (b[0] - a[0]) * step) * (seated ? 1 : f.aspect / 2),
        a[1] + (b[1] - a[1]) * step + 0.195 * arc,
        a[2] + (b[2] - a[2]) * step,
      )
      const face = Math.atan2(b[0] - a[0], b[2] - a[2])
      body.rotation.y =
        T.MathUtils.lerp(-0.4 * Math.sign(a[0]), face, T.MathUtils.smoothstep(u, 0, 0.18)) +
        (-0.4 * Math.sign(b[0]) - face) * T.MathUtils.smoothstep(u, 0.86, 1)
      body.scale.setScalar(seated ? 0.063 : 0.059 * Math.min(1, f.aspect))
      if (!f.reduced && u === 1) body.scale.y *= 1 + .035 * Math.sin(f.t * 2 * Math.PI / 4.5)
      actor.update(u < 0.88 ? (u / 0.88) * 5 : (5 * (1 - u)) / 0.12)
    }
  }
}
