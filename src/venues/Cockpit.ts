import { upholster } from './upholster'
import { chauffeur, type DriverFactory } from '../avatars/Chauffeur'
import * as T from 'three'
import { batch, finish, glow, line, mesh, paint, type Frame } from '../stage'
import { LoopSubdivision, trimCage, type XYZ } from '../geometry/LoopSubdivision'

function enamel(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const g = c.getContext('2d')!
  draw(g)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return finish(new T.MeshBasicMaterial({ map }), 'dial')
}
function dial(kind: number) {
  return enamel(512, 512, (g) => {
    g.translate(256, 256)
    const face = g.createRadialGradient(0, 0, 20, 0, 0, 256)
    face.addColorStop(0, '#111724')
    face.addColorStop(0.82, '#34251e')
    face.addColorStop(1, '#0a0808')
    g.fillStyle = face
    g.fillRect(-256, -256, 512, 512)
    g.lineWidth = 2
    g.strokeStyle = '#cb8140'
    for (const r of [146, 234]) {
      g.beginPath()
      g.arc(0, 0, r, 0, Math.PI * 2)
      g.stroke()
    }
    g.shadowColor = '#ff882a'
    g.shadowBlur = 10
    g.fillStyle = '#ffdf98'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60 - 0.5) * Math.PI * 1.48
      g.save()
      g.rotate(a)
      g.fillStyle = i > 52 ? '#ff733f' : '#ffdf98'
      g.fillRect(-2, -225, i % 5 ? 2.6 : 6, i % 5 ? 13 : 27)
      g.restore()
      if (i % 5 === 0) {
        g.font = '600 28px Georgia'
        g.fillText(String(kind === 0 ? i * 2 : i / 5), Math.sin(a) * 172, -Math.cos(a) * 172)
      }
    }
    g.font = 'bold 22px Georgia'
    g.fillText(['M P H', 'R P M', 'F U E L'][kind], 0, -79)
    g.font = 'italic 29px Georgia'
    g.fillText('Starlight', 0, 94)
    g.fillStyle = '#0a0909'
    g.fillRect(-70, 118, 140, 38)
    g.font = '24px monospace'
    g.fillStyle = '#ffdfa8'
    g.fillText(['0 0 1 9 5 9', '× 1 0 0', 'G A L'][kind], 0, 138)
    g.rotate([0.47, -0.72, 1.14][kind])
    g.fillStyle = '#ff6534'
    g.beginPath()
    g.moveTo(-9, 55)
    g.lineTo(0, -201)
    g.lineTo(9, 55)
    g.fill()
    g.fillStyle = '#e0b787'
    g.beginPath()
    g.arc(0, 0, 21, 0, 7)
    g.fill()
  })
}
function radio() {
  return enamel(768, 200, (g) => {
    g.fillStyle = '#170f0b'
    g.fillRect(0, 0, 768, 200)
    g.fillStyle = '#ffd185'
    g.font = '32px Georgia'
    g.textAlign = 'center'
    g.shadowColor = '#ffa32e'
    g.shadowBlur = 9
    for (let i = 0; i < 61; i++) {
      g.fillRect(54 + i * 11, 106, 3, i % 5 ? 14 : 35)
      if (i % 10 === 0) g.fillText(String(54 + i * 1.8), 54 + i * 11, 79)
    }
    g.fillRect(35, 97, 698, 2)
    g.fillStyle = '#ff4928'
    g.fillRect(469, 28, 6, 142)
  })
}

export function cockpit(scene: T.Scene, trim: T.BufferGeometry, driver: DriverFactory = chauffeur) {
  const shell = new T.Group(),
    instruments = new T.Group(),
    wheel = new T.Group(),
    mirror = new T.Group()
  scene.add(shell, instruments, wheel, mirror)
  const chrome = finish(paint(0xe4e6ed, 95), 'chrome'),
    pearl = finish(paint(0xffe6bf, 72), 'paint')
  const ruby = finish(paint(0x751327, 85), 'paint'),
    leather = finish(paint(0x37212a, 11), 'leather')
  const black = finish(paint(0x130e18, 12), 'leather'),
    warm = glow(0xffbd63)
  const soft = LoopSubdivision(trimCage(), 1),
    ball = new T.SphereGeometry(1, 24, 16)
  const strip = (y: number, z: number, r: number, mat: T.Material) => {
    const pts: XYZ[] = []
    for (let i = -6; i <= 6; i++) {
      const u = i / 6
      pts.push([u * 2.7, y - 0.043 * u * u, z + 0.29 * u * u])
    }
    line(shell, pts, r, mat)
  }
  // Wrap the dash around the driver by curving each subdivided section.
  function fascia(y: number, z: number, w: number, h: number, d: number, mat: T.Material) {
    const g = trim.clone().scale(w, h, d)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / 2.7
      p.setY(i, p.getY(i) - 0.043 * a * a)
      p.setZ(i, p.getZ(i) + 0.29 * a * a)
    }
    g.computeVertexNormals()
    mesh(shell, g, mat, 0, y, z)
  }
  fascia(-0.947, -2.62, 5.25, 0.25, 1.49, ruby)
  fascia(-0.86, -1.98, 5.4, 0.75, 0.53, ruby)
  fascia(-0.542, -2.06, 5.5, 0.155, 0.48, leather)
  strip(-0.556, -1.783, 0.011, chrome)
  strip(-0.572, -1.78, 0.0028, warm)
  strip(-0.864, -1.659, 0.019, chrome)
  strip(-0.889, -1.659, 0.006, pearl)
  const stitch = batch(),
    box = new T.BoxGeometry()
  for (let i = -110; i <= 110; i++) {
    const x = i * 0.021,
      a = x / 2.7
    stitch.add(box, 0xb98062, x, -0.516 - 0.043 * a * a, -1.808 + 0.29 * a * a, 0.013, 0.004, 0.004)
  }
  mesh(shell, stitch.geometry(), glow(0xaa7754))
  const posts = new T.Group()
  shell.add(posts)
  for (const s of [-1, 1]) {
    const path: XYZ[] = [
      [s * 1.18, -.56, -1.82],
      [s * 1.09, -.29, -1.78],
      [s * 1.01, -.14, -1.73],
      [s * .93, -.123, -1.72],
      [s * .74, -.12, -1.72],
    ]
    line(posts, path, 0.028, black)
    line(
      posts,
      path.map(([x, y, z]) => [x - 0.016 * s, y, z + 0.046]),
      0.01,
      chrome,
    )
    line(
      posts,
      path.map(([x, y, z]) => [x - 0.025 * s, y, z + 0.052]),
      0.006,
      pearl,
    )
    mesh(shell, soft, leather, 1.83 * s, -0.93, -1.43, 0.88, 0.71, 0.65).rotation.z = s * 0.16
    mesh(shell, trim, chrome, 1.83 * s, -0.653, -1.34, 0.83, 0.021, 0.34).rotation.z = s * 0.16
    mesh(shell, trim, leather, 1.68 * s, -0.97, -1.18, 0.92, 0.78, 0.62)
    for (let i = 0; i < 6; i++)
      mesh(shell, soft, black, s * (1.22 + i * 0.056), -0.859, -1.15, 0.049, 0.4, 0.4).rotation.z =
        s * 0.08
  }
  line(shell, [[-.78,-.12,-1.72],[0,-.11,-1.73],[.78,-.12,-1.72]], .022, chrome)
  // Door rails and rear bench continue around the passenger compartment.
  for (const side of [-1,1]) {
    mesh(shell,soft,leather,side*1.12,-.79,-.23,.19,.56,3.35)
    mesh(shell,trim,chrome,side*1.12,-.51,-.23,.17,.025,3.35)
  }
  mesh(shell,soft,leather,0,-.66,1.08,2.4,.95,.33)
  mesh(shell,trim,chrome,0,-.19,1.08,2.38,.026,.26)
  // Recessed ivory-rimmed cluster, convex rings and enamel instrument faces.
  mesh(instruments, trim, black, 0, 0.011, -0.081, 0.935, 0.326, 0.125)
  for (const i of [0, 1, 2]) {
    const r = i === 0 ? 0.139 : 0.098,
      x = [0, -0.256, 0.256][i]
    mesh(instruments, new T.TorusGeometry(r + 0.01, 0.013, 12, 72), chrome, x, 0, -0.012)
    mesh(instruments, new T.TorusGeometry(r - 0.002, 0.004, 8, 64), warm, x, 0, 0.001)
    mesh(instruments, new T.CircleGeometry(r, 80), dial(i), x, 0, 0)
    mesh(instruments, ball, chrome, x, 0, 0.005, 0.012, 0.012, 0.01)
  }
  const console = new T.Group()
  scene.add(console)
  mesh(console, trim, chrome, 0, 0, -0.034, 0.53, 0.151, 0.067)
  mesh(console, new T.PlaneGeometry(0.467, 0.098), radio(), 0, 0, 0.001)
  for (const side of [-1, 1]) {
    for (const [r, z, mat] of [
      [0.052, 0.008, chrome],
      [0.037, 0.033, black],
      [0.029, 0.05, pearl],
    ] as const)
      mesh(console, ball, mat, side * 0.308, 0, z, r, r, 0.027)
  }
  for (let i = -2; i <= 2; i++) mesh(console, soft, pearl, i * 0.065, -0.104, 0, 0.058, 0.041, 0.067)
  const badge = enamel(800, 168, (g) => {
    g.fillStyle = '#50121f'
    g.fillRect(0, 0, 800, 168)
    g.textAlign = 'center'
    g.fillStyle = '#ffdfae'
    g.font = 'italic bold 102px Georgia'
    g.fillText('Starlight', 400, 120)
    g.fillRect(30, 81, 135, 4)
    g.fillRect(635, 81, 135, 4)
  })
  const emblem = mesh(shell, new T.PlaneGeometry(0.503, 0.105), badge, 0.938, -0.674, -1.635)
  const grille = batch()
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++)
      grille.add(box, 0xd3c6b0, s * 0.457, -0.052 + 0.02 * i, 0, 0.104, 0.006, 0.02)
  mesh(console, grille.geometry(), chrome)
  // Period thin rim, three tapered spokes, horn ring and central medallion.
  for (const [r, t, z, m] of [
    [0.262, 0.017, 0, pearl],
    [0.262, 0.003, 0.016, chrome],
    [0.171, 0.006, 0.02, chrome],
  ] as const)
    mesh(wheel, new T.TorusGeometry(r, t, 12, 96), m, 0, 0, z)
  for (const a of [-0.24, Math.PI + 0.24, -Math.PI / 2]) {
    const arm = new T.Group()
    wheel.add(arm)
    arm.rotation.z = a
    mesh(arm, soft, chrome, 0.147, 0, 0.001, 0.217, 0.044, 0.027)
    mesh(arm, soft, black, 0.152, 0, 0.016, 0.121, 0.011, 0.003)
  }
  for (const [r, z, m] of [
    [0.073, 0.012, chrome],
    [0.061, 0.026, pearl],
    [0.042, 0.039, ruby],
    [0.017, 0.048, chrome],
  ] as const)
    mesh(wheel, ball, m, 0, 0, z, r, r, 0.017)
  // Rear-view mirror and its curved stalk.
  line(
    mirror,
    [
      [0, 0.03, 0],
      [0, 0.108, -0.05],
      [0.058, 0.16, -0.084],
    ],
    0.012,
    chrome,
  )
  mesh(mirror, trim, chrome, 0, 0, 0, 0.412, 0.12, 0.038)
  const glass = enamel(512, 140, (g) => {
    const v = g.createLinearGradient(0, 0, 0, 140)
    for (const [p, c] of [
      [0, '#101327'],
      [0.46, '#30445a'],
      [0.68, '#efa963'],
      [0.72, '#302332'],
      [1, '#070d1c'],
    ] as const)
      v.addColorStop(p, c)
    g.fillStyle = v
    g.fillRect(0, 0, 512, 140)
    g.fillStyle = '#120f1f'
    g.beginPath()
    g.moveTo(0, 68)
    g.lineTo(200, 100)
    g.lineTo(512, 75)
    g.lineTo(512, 140)
    g.lineTo(0, 140)
    g.fill()
    g.shadowColor = '#ff7024'
    g.shadowBlur = 15
    g.fillStyle = '#fff9bb'
    for (const x of [133, 161, 402, 421]) g.fillRect(x, 104, 8, 5)
  })
  mesh(mirror, trim, glass, 0, 0, 0.019, 0.379, 0.096, 0.014)
  // Subdivision creates positions only. Give mirror glass planar coordinates.
  const face = mirror.children.at(-1) as T.Mesh
  face.geometry = trim.clone()
  const a = face.geometry.attributes.position,
    uv = []
  for (let i = 0; i < a.count; i++) uv.push(0.5 + a.getX(i), 0.5 + a.getY(i))
  face.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mirror.rotation.z = -0.048
  // Low split seat backs leave the central radio and the road in view.
  const seats = new T.Group()
  scene.add(seats)
  const hide = finish(paint(0x70182a, 22), 'leather')
  const seam = paint(0xe8a972, 24)
  for (const s of [-1, 1]) {
    const seat = new T.Group()
    seats.add(seat)
    seat.position.set(s * 0.54, -0.48, -0.608)
    seat.rotation.x = -0.37
    seat.rotation.z = s * 0.054
    mesh(seat, trim, hide, 0, 0, 0, 0.546, 0.433, 0.144)
    mesh(seat, trim, leather, 0, -0.011, 0.052, 0.492, 0.396, 0.083)
    for (let i = -4; i <= 4; i++) {
      const a = i / 4
      mesh(
        seat,
        trim,
        hide,
        0.048 * i,
        -0.039 - 0.016 * a * a,
        0.077 - 0.009 * a * a,
        0.047,
        0.348,
        0.056,
      )
    }
    const edge: XYZ[] = [
      [-0.246, -0.11, 0.056],
      [-0.244, 0.086, 0.055],
      [-0.208, 0.148, 0.058],
      [-0.113, 0.169, 0.069],
      [0, 0.173, 0.07],
      [0.113, 0.169, 0.069],
      [0.208, 0.148, 0.058],
      [0.244, 0.086, 0.055],
      [0.246, -0.11, 0.056],
    ]
    line(
      seat,
      edge.map(([x, y, z]) => [x, y, z + 0.03]),
      0.004,
      seam,
    )
    line(
      seat,
      edge.map(([x, y, z]) => [x * 1.043, y + 0.018, z + 0.005]),
      0.006,
      chrome,
    )
    const thread = batch()
    for (let i = -20; i <= 20; i++) {
      const a = i / 20
      thread.add(
        box,
        0xdd9662,
        0.188 * a,
        0.153 - 0.018 * a * a,
        0.099 - 0.013 * a * a,
        0.005,
        0.0015,
        0.002,
        -a * 0.2,
      )
    }
    mesh(seat, thread.geometry(), seam)
  }
  const steer = driver(scene, wheel, trim)
  return (f: Frame) => {
    upholster(f, hide, leather, ruby)
    const ratio = f.aspect / 2,
      compact = Math.min(1, ratio * 1.44)
    shell.scale.x = seats.scale.x = ratio
    instruments.position.set(-0.707 * ratio, -0.66, -1.608)
    emblem.visible = f.aspect > 1.3
    instruments.scale.setScalar(compact)
    wheel.position.set(-0.498 * ratio, -0.531, -1.2)
    wheel.scale.setScalar(compact)
    wheel.rotation.set(-0.27, 0, -f.bend * 0.31)
    steer(f)
    console.position.set((f.aspect < 1.3 ? 0.24 : 0.175) * ratio, -0.693, -1.637)
    console.scale.setScalar(Math.min(1, ratio * 1.1))
    mirror.position.set(0, -.244, -1.60)
    mirror.scale.setScalar(Math.min(.7, 0.75 * ratio))
  }
}
