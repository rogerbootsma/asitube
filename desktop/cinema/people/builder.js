// Builds one dressed, rigged low-poly person from a base (body rings, head, hair,
// hand) and an outfit. Plain data in, plain data out: the same code feeds the web
// page and the Blender file. Metres, +Y up, the person faces +Z, their left is +X.

export const ZONE = { skin: 0, hair: 1, lips: 2, brow: 3, beard: 4, metal: 5, mouth: 6, teeth: 7, top: 8, bottom: 9, shoes: 10, accent: 11, shirt: 12, dark: 13, eye: 14 }
export const BONES = ['root', 'hips', 'spine', 'chest', 'neck', 'head', 'eye.L', 'eye.R']
const SIDE = ['clavicle', 'upperArm', 'forearm', 'hand', 'thumb1', 'thumb2', 'index1', 'index2', 'middle1', 'middle2', 'ring1', 'ring2', 'pinky1', 'pinky2', 'thigh', 'shin', 'foot', 'toe']
for (const s of ['L', 'R']) for (const n of SIDE) BONES.push(n + '.' + s)
export const B = Object.fromEntries(BONES.map((n, i) => [n, i]))
export const PARENT = BONES.map((n) => {
  const [k, s] = n.split('.'), p = (q) => B[s ? q + '.' + s : q]
  const up = { root: -1, hips: B.root, spine: B.hips, chest: B.spine, neck: B.chest, head: B.neck, eye: B.head, clavicle: B.chest }
  if (k in up) return up[k]
  if (k === 'upperArm') return p('clavicle'); if (k === 'forearm') return p('upperArm'); if (k === 'hand') return p('forearm')
  if (k === 'thigh') return B.hips; if (k === 'shin') return p('thigh'); if (k === 'foot') return p('shin'); if (k === 'toe') return p('foot')
  return k.endsWith('1') ? p('hand') : p(k.slice(0, -1) + '1')
})

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
const lerp = (a, b, t) => add(a, mul(sub(b, a), t))
const mixn = (a, b, t) => a + (b - a) * t
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => mul(a, 1 / (Math.hypot(...a) || 1))
const mean = (pts) => mul(pts.reduce(add, [0, 0, 0]), 1 / pts.length)
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const hash = (a, b, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s) }
const table = (rows, x) => { if (x <= rows[0][0]) return rows[0][1]; for (let i = 1; i < rows.length; i++) if (x <= rows[i][0]) return mixn(rows[i - 1][1], rows[i][1], (x - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0])); return rows.at(-1)[1] }

// ---------------------------------------------------------------- outfits -----
// Heights on the body are rows: 0 seat, 2 hips, 5.6 waist, 8 armpit, 10 shoulder, 11 neck.
// neck: how high the top reaches at the front centre, at 1, 2 (towards the arm) and at the back.
const NECK = { v: [8.5, 9.5, 10.6, 11], deep: [7.6, 8.9, 10.55, 10.8], round: [10.45, 10.5, 10.8, 11], boat: [10.7, 10.7, 10.8, 10.9], high: [11, 11, 11, 11], sweet: [8.15, 8.65, 8.6, 7.7], straight: [8.6, 8.6, 8.6, 8.1], off: [9.0, 9.05, 9.1, 9.0], scoop: [9.2, 9.45, 10.5, 10.8] }
export const OUTFITS = {
  f: {
    tea: { name: 'Tea dress', top: { neck: 'v', sleeve: null }, skirt: { hem: 0.68, flare: 0.21, pleats: 8, fold: 0.034 }, shoes: 'pumps' },
    teamini: { name: 'Short tea dress', top: { neck: 'v', sleeve: null }, skirt: { hem: 0.40, flare: 0.15, pleats: 8, fold: 0.026 }, belt: true, shoes: 'pumps' },
    cocktail: { name: 'Short-sleeve cocktail dress', top: { neck: 'round', sleeve: 'short' }, skirt: { hem: 0.50, flare: 0.13, pleats: 6, fold: 0.022 }, belt: true, shoes: 'pumps' },
    datemini: { name: 'Off-shoulder mini', top: { neck: 'off', sleeve: 'off' }, skirt: { hem: 0.335, flare: 0.012 }, shoes: 'pumps' },
    slip: { name: 'Slip dress', top: { neck: 'sweet', straps: true }, skirt: { hem: 0.42, flare: 0.055, pleats: 5, fold: 0.010 }, shoes: 'pumps' },
    skater: { name: 'Short flared dress', top: { neck: 'scoop', sleeve: 'cap' }, skirt: { hem: 0.37, flare: 0.16, pleats: 9, fold: 0.024 }, belt: true, shoes: 'pumps' },
    funnel: { name: 'Funnel-collar shift dress', top: { neck: 'high', sleeve: 'bell', collar: 'funnel' }, skirt: { hem: 0.47, flare: 0.018 }, shoes: 'boots' },
    gala: { name: 'Gala gown', top: { neck: 'sweet', straps: false }, skirt: { hem: 0.975, flare: 0.36, pleats: 10, fold: 0.040 }, belt: true, shoes: 'pumps' },
    galav: { name: 'Gala gown, deep neckline', top: { neck: 'deep', sleeve: null }, skirt: { hem: 0.975, flare: 0.27, pleats: 7, fold: 0.040 }, belt: true, shoes: 'pumps' },
    slit: { name: 'Gown with a slit', top: { neck: 'straight', straps: true }, skirt: { hem: 0.97, flare: 0.17, slit: true, pleats: 6, fold: 0.020 }, shoes: 'pumps' },
    evening: { name: 'Long-sleeve evening gown', top: { neck: 'boat', sleeve: 'long', collar: 'cowl' }, skirt: { hem: 0.97, flare: 0.30, pleats: 8, fold: 0.036 }, shoes: 'boots' },
    wrap: { name: 'Wrap jacket and pleated skirt', skirt: { hem: 0.72, flare: 0.13, pleats: 16, fold: 0.024, zone: 'bottom' }, jacket: { low: 3, wrap: true, peplum: true, lapel: 0.8, collar: true, fit: 0.9 }, shoes: 'flats' },
    miniskirt: { name: 'Knit top and short skirt', top: { neck: 'round', sleeve: 'short' }, skirt: { hem: 0.33, flare: 0.11, pleats: 14, fold: 0.020, zone: 'bottom' }, belt: true, shoes: 'boots' },
    blazer: { name: 'Blazer and short skirt', top: { neck: 'scoop', sleeve: null, zone: 'shirt' }, skirt: { hem: 0.35, flare: 0.012, zone: 'bottom' }, jacket: { low: 2, button: 5.6, lapel: 1, collar: true, buttons: [[5.6, 0.25]], pockets: true, fit: 0.9 }, shoes: 'pumps' },
    crop: { name: 'Cropped jacket and skirt', top: { neck: 'scoop', sleeve: null, zone: 'shirt' }, skirt: { hem: 0.50, flare: 0.13, pleats: 6, fold: 0.018, zone: 'bottom' }, jacket: { low: 5, button: 7.0, open: 0.8, lapel: 1, collar: true, fit: 0.9 }, shoes: 'boots' },
    coatdress: { name: 'Wrap coat dress', skirt: null, jacket: { low: 1, tail: 0.66, flare: 0.17, pleat: 0.03, wrap: true, lapel: 1.15, collar: true, stand: true, fit: 0.85, cuffs: true }, shoes: 'boots' },
    longcoat: { name: 'Long coat and wide trousers', top: { neck: 'high', sleeve: null, zone: 'shirt', collar: 'polo' }, trousers: { shape: 'wide' }, jacket: { low: 1, tail: 0.68, flare: 0.14, button: 5.6, open: 0.4, spread: 0.9, lapel: 1.1, collar: true, buttons: [[5.6, 0.25]], pockets: true, fit: 0.9, cuffs: true }, shoes: 'boots' },
    jumpsuit: { name: 'Jumpsuit', top: { neck: 'deep', sleeve: null }, trousers: { shape: 'wide', zone: 'top' }, belt: true, shoes: 'pumps' },
    suit: { name: 'Fitted trouser suit', top: { neck: 'deep', sleeve: null, zone: 'shirt' }, trousers: { shape: 'slim' }, jacket: { low: 2, button: 6, lapel: 1, collar: true, buttons: [[6, 0.25], [4.8, 0.25]], pockets: true, fit: 0.85, peplum: true }, shoes: 'pumps' },
    bell: { name: 'Bell-sleeve jacket and trousers', top: { neck: 'scoop', sleeve: null, zone: 'shirt' }, trousers: { shape: 'slim' }, jacket: { low: 4, button: 5.4, lapel: 1.1, collar: true, sleeve: 'bellong', buttons: [[5.4, 0.6]], fit: 1 }, belt: true, shoes: 'boots' },
  },
  m: {
    peacoat: { name: 'Double-breasted jacket', shirt: 'dark', trousers: { shape: 'slim' }, jacket: { low: 1, double: true, button: 6.4, lapel: 1.35, collar: true, buttons: [[6.4, 1.0], [6.4, -1.0], [5.2, 0.9], [5.2, -0.9]], pockets: true }, shoes: 'oxford' },
    trench: { name: 'Belted wrap coat', shirt: 'dark', trousers: { shape: 'slim' }, jacket: { low: 1, tail: 0.27, flare: 0.05, wrap: true, lapel: 1.0, collar: true, stand: true, belt: true, cuffs: true, pockets: true }, shoes: 'boots' },
    marigold: { name: 'Short jacket, pleated trousers', shirt: 'open', trousers: { shape: 'pleated', cuff: true }, jacket: { low: 3, button: 5.2, lapel: 1.25, collar: true, buttons: [[5.0, 0.2]] }, shoes: 'boots' },
    bomber: { name: 'Zip jacket', shirt: 'tee', trousers: { shape: 'slim', stripe: true }, jacket: { low: 2, open: 0.75, straight: true, stand: true, lapel: 0, collar: true, zip: true, cuffs: true, band: true, pockets: true }, shoes: 'sneaker' },
    copper: { name: 'Suit with wide trousers', shirt: 'tie', trousers: { shape: 'wide', cuff: true }, jacket: { low: 1, button: 5.6, lapel: 1.1, collar: true, buttons: [[5.6, 0.2]], pockets: true }, shoes: 'boots' },
    utility: { name: 'Work jacket', shirt: 'tee', trousers: { shape: 'straight', cargo: true }, jacket: { low: 3, open: 0.5, straight: true, lapel: 0, collar: true, band: true, chest: true, cuffs: true }, shoes: 'boots' },
    longcoat: { name: 'Long coat', shirt: 'turtle', trousers: { shape: 'slim' }, jacket: { low: 1, tail: 0.44, flare: 0.07, wrap: true, lapel: 1.35, collar: true, stand: true, cuffs: true }, shoes: 'boots' },
    track: { name: 'Track jacket', shirt: 'tee', trousers: { shape: 'jogger' }, jacket: { low: 3.5, straight: true, closed: true, stand: true, lapel: 0, collar: true, zip: true, cuffs: true, band: true }, shoes: 'sneaker' },
    tunic: { name: 'Sharp-shoulder wrap jacket', shirt: 'turtle', trousers: { shape: 'jogger' }, jacket: { low: 1, wrap: true, peplum: true, lapel: 1.1, pads: 0.035 }, shoes: 'oxford' },
    tux: { name: 'Tuxedo', shirt: 'bow', shirtZone: 'teeth', trousers: { shape: 'slim' }, jacket: { low: 1, button: 5.2, lapel: 1.05, satin: true, collar: true, buttons: [[5.2, 0.2]], pockets: true }, shoes: 'oxford' },
    waistcoat: { name: 'Waistcoat and tie', shirt: 'tie', sleeves: 'long', trousers: { shape: 'slim' }, vest: true, shoes: 'oxford' },
    rolled: { name: 'Shirt, rolled sleeves', shirt: 'shirt', sleeves: 'elbow', shirtZone: 'top', trousers: { shape: 'straight' }, belt: true, shoes: 'boots' },
    tee: { name: 'T-shirt', shirt: 'tee', sleeves: 'short', shirtZone: 'top', trousers: { shape: 'straight' }, belt: true, shoes: 'sneaker' },
  },
}

// How high a neckline reaches at a column (0 front, 8 back).
// A bare-shouldered top dips under the arm at the side, so nothing sticks out there.
const DIP = [[2, 0], [3, 7.95], [4, 7.5], [5, 7.9], [6, 0]]
const neckAt = (n, jj) => n[2] < 9 && jj > 2 && jj < 6 ? (() => { const k = Math.min(3, Math.floor(jj) - 2), a = k ? DIP[k][1] : n[2], c = k < 3 ? DIP[k + 1][1] : n[3]; return a + (c - a) * (jj - 2 - k) })() : jj <= 1 ? mixn(n[0], n[1], jj) : jj <= 2 ? mixn(n[1], n[2], jj - 1) : jj <= 3 ? mixn(n[2], n[2] >= 11 ? 11 : n[2] > 10 ? 10.80 : n[2], jj - 2) : jj < 5 ? (n[2] >= 11 ? 11 : n[2] > 10 ? 10.80 : mixn(n[2], n[3], (jj - 3) / 3)) : n[2] > 10 ? mixn(n[2] >= 11 ? 11 : 10.80, Math.min(n[3], n[2] >= 11 ? 11 : 10.72), clamp((jj - 5) / 3, 0, 1)) : mixn(n[2], n[3], clamp((jj - 3) / 3, 0, 1))
const SHIRT = { tee: [10.5, 10.55, 10.9, 11], open: [8.6, 9.6, 10.8, 11], shirt: [9.6, 10.4, 11, 11] }

export function buildPerson(base, outfitId, hand, opts = {}) {
  const male = base.sex === 'm', look = OUTFITS[base.sex][outfitId] ?? Object.values(OUTFITS[base.sex])[0]
  const V = [], W = [], F = [], Z = [], M = { blink: new Map(), jaw: new Map(), smile: new Map(), brow: new Map(), gather: new Map(), shade: new Map() }
  const cloth = []
  let headFrom = 0
  const J = base.joints, T = base.torso, NT = 16, RT = T.length - 1, unit = male ? 1.06 : 1
  const vert = (p, w) => { V.push(p.slice()); W.push(w); return V.length - 1 }
  const face = (ids, zone) => { const u = ids.filter((v, i) => v !== ids[(i + 1) % ids.length]); if (u.length > 2) { F.push(u); Z.push(zone) } }
  const facing = (ids) => { const p = ids.map((i) => V[i]); return p.length > 3 ? cross(sub(p[2], p[0]), sub(p[3], p[1])) : cross(sub(p[1], p[0]), sub(p[2], p[0])) }
  // A face that looks away from `inside`; `along` picks which way it is cut in two.
  const out = (ids, zone, inside, cutTurn = 0) => {
    if (ids.length === 4 && cutTurn) ids = [ids[1], ids[2], ids[3], ids[0]]
    const n = facing(ids), c = mean(ids.map((i) => V[i]))
    if (Math.hypot(...n) < 1e-9) return
    face(dot(n, sub(c, inside)) < 0 ? ids.slice().reverse() : ids, zone)
  }
  const towards = (ids, zone, dir) => face(dot(facing(ids), dir) < 0 ? ids.slice().reverse() : ids, zone)
  const w2 = (a, b, t) => [a, b, t], one = (a) => [a, a, 0], mirror = (p) => [-p[0], p[1], p[2]]
  const strip = (a, b, zone, inside, closed = true) => { const n = a.length; for (let j = 0; j < (closed ? n : n - 1); j++) out([a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]], zone, inside, j & 1) }

  // ---- the body as a surface: row u, column j (0 front, 4 left side, 8 back) ----
  const tc = T.map((r) => mean(r))
  const N = T.map((r, i) => r.map((p, j) => {
    const a = T[Math.max(0, i - 1)][j], b = T[Math.min(RT, i + 1)][j], c = r[(j + 15) % 16], d = r[(j + 1) % 16]
    let n = norm(cross(sub(d, c), sub(b, a))); const o = [p[0] - tc[i][0], 0.02, p[2] - tc[i][2]]
    if (dot(n, o) < 0) n = mul(n, -1)
    if (i <= 1) { n = norm([p[0], 0, p[2] - tc[i][2]]) }
    return n
  }))
  const at = (G, u, j) => { u = clamp(u, 0, RT); j = ((j % 16) + 16) % 16; const i = Math.min(RT - 1, Math.floor(u)), k = Math.floor(j), a = lerp(G[i][k], G[i][(k + 1) % 16], j - k), b = lerp(G[i + 1][k], G[i + 1][(k + 1) % 16], j - k); return lerp(a, b, u - i) }
  const skinAt = (u, j, off = 0) => add(at(T, u, j), mul(norm(at(N, u, j)), off))
  const hipY = J.hips[1], chestY = J.chest[1], spineY = J.spine[1]
  function bodyW(p, u, j) {
    j = ((j % 16) + 16) % 16
    const side = p[0] > 0.004 ? 'L' : p[0] < -0.004 ? 'R' : null
    if (u <= 2) { const t = table([[0, 0.55], [1, 0.3], [2, 0.08]], u) * clamp(Math.abs(p[0]) / 0.07, 0, 1); return side ? w2(B.hips, B['thigh.' + side], t) : one(B.hips) }
    if (u > 7.6 && u < 10.8 && side) { const reach = clamp((Math.abs(p[0]) - 0.06) / 0.10, 0, 1) * smooth(7.6, 9, u) * smooth(11, 10.3, u); if (reach > 0.02) return w2(B.chest, B['clavicle.' + side], 0.7 * reach) }
    const y = p[1]
    if (y < spineY) return w2(B.hips, B.spine, smooth(hipY - 0.02, spineY, y))
    if (y < chestY) return w2(B.spine, B.chest, smooth(spineY, chestY, y))
    return u > 10.5 ? w2(B.chest, B.neck, 0.35 * (u - 10.5) * 2) : one(B.chest)
  }
  const mid = (u) => { const i = clamp(Math.floor(u), 0, RT - 1); return lerp(tc[i], tc[i + 1], clamp(u - i, 0, 1)) }
  const ARM = [[9, 3], [10, 3], [10, 4], [10, 5], [9, 5], [8, 5], [8, 4], [8, 3]] // the arm hole
  const inHole = (i, j) => (i === 8 || i === 9) && (j === 3 || j === 4)

  // ---- skin: only what the clothes leave bare ------------------------------
  const top = look.top, jacket = look.jacket, trousers = look.trousers, skirt = look.skirt
  const openTop = top && !jacket ? NECK[top.neck] : null
  const showBody = male ? (look.shirt === 'open' || look.shirt === 'shirt' || look.shirt === 'tee') : (!!top && top.neck !== 'high') || (jacket && jacket.wrap && !top)
  // Skin that lies under cloth is drawn in a little, so it never looks through at a neckline.
  const line = male ? SHIRT[look.shirt] : top ? NECK[top.neck] : null, sunk = (i, j) => (!line || (top && !top.sleeve && j >= 3 && j <= 5 && i >= 8) ? 0 : -0.011 * smooth(0.0, 0.55, neckAt(line, j) - i))
  if (showBody) for (const s of [1, -1]) {
    const col = (j) => (s === 1 ? j : (16 - j) % 16), from = male ? 8 : 7
    const ids = []
    for (let i = from; i <= RT; i++) ids.push(Array.from({ length: 9 }, (_, j) => { const p = skinAt(i, col(j), sunk(i, j)); return vert(p, bodyW(p, i, col(j))) }))
    for (let i = from; i < RT; i++) for (let j = 0; j < 8; j++) if (!inHole(i, j)) out([ids[i - from][j], ids[i - from][j + 1], ids[i + 1 - from][j + 1], ids[i + 1 - from][j]], ZONE.skin, mid(i + 0.5), (i + j) & 1)
  }
  { // neck: three loops, so it turns without folding
    const rings = [T[RT], ...base.neck].map((r, k) => r.map((p) => vert(p, k === 0 ? w2(B.chest, B.neck, 0.35) : k === 1 ? w2(B.chest, B.neck, 0.7) : k < 4 ? one(B.neck) : w2(B.neck, B.head, k === 4 ? 0.35 : 0.8))))
    for (let k = 0; k < rings.length - 1; k++) strip(rings[k], rings[k + 1], ZONE.skin, mean(base.neck[1]))
  }

  // ---- arms -----------------------------------------------------------------
  const arm = base.arm, NA = arm.length, armC = arm.map((r) => mean(r))
  const elbowW = [0, 0, 0, 0, 0.04, 0.2, 0.5, 0.8, 0.96, 1, 1, 1, 1]
  const armW = (a, s) => (a === 0 ? w2(B['upperArm.' + s], B['clavicle.' + s], 0.55) : a === 1 ? w2(B['upperArm.' + s], B['clavicle.' + s], 0.18) : a < 4 ? one(B['upperArm.' + s]) : a < 9 ? w2(B['upperArm.' + s], B['forearm.' + s], elbowW[a]) : a < 10 ? one(B['forearm.' + s]) : w2(B['forearm.' + s], B['hand.' + s], a === 10 ? 0.07 : a === 11 ? 0.22 : 0.48))
  const flipOf = (s) => (s === 'L' ? (p) => p : mirror)
  // An open tube round the arm: list of [ring position, distance from the skin, extra downwards]
  function sleeve(s, list, zone, hole, opt = {}) {
    const flip = flipOf(s); let prev = hole, first = true, pc = null
    list.forEach(([a, d, w = 0], n) => {
      const i = Math.min(NA - 2, Math.floor(a)), t = a - i, c = lerp(armC[i], armC[i + 1], t), dir = norm(sub(armC[i + 1], armC[i]))
      const ring = arm[i].map((p, j) => {
        const q = lerp(p, arm[i + 1][j], t), r = sub(q, c), flat = norm(sub(r, mul(dir, dot(r, dir))))
        const jig = opt.fold && n > 0 && n < list.length - 1 ? (hash(n, j, 3) - 0.4) * opt.fold : 0
        const down = w * Math.max(0, dot(flat, [-0.55, -0.4, -0.5]) + 0.35)
        return vert(flip(add(add(q, mul(flat, d + jig)), mul(flat, down))), armW(Math.round(a), s))
      })
      const cc = flip(c)
      if (prev) for (let j = 0; j < 8; j++) out([prev[j], prev[(j + 1) % 8], ring[(j + 1) % 8], ring[j]], Array.isArray(zone) ? zone[n] : zone, first && hole ? mean([...prev, ...ring].map((i) => V[i])) : lerp(pc ?? cc, cc, 0.5), (n + j) & 1)
      prev = ring; pc = cc; first = false
    })
    return prev
  }
  const SLEEVES = {
    cap: [[0, 0.010], [1, 0.016]], short: [[0, 0.009], [1, 0.011], [2, 0.014], [2.9, 0.018]], elbow: [[0, 0.010], [1, 0.012], [2, 0.014], [3.4, 0.016], [4.6, 0.018]],
    long: [[0, 0.007], [1, 0.008], [2, 0.009], [3, 0.009], [4, 0.010], [5, 0.010], [6, 0.011], [7, 0.010], [8, 0.010], [9, 0.009], [10, 0.009], [11, 0.009], [11.8, 0.009]],
    bell: [[0, 0.008], [1, 0.010], [2, 0.012], [3, 0.014], [4, 0.017], [5, 0.021], [6, 0.028, 0.01], [7, 0.040, 0.02], [8, 0.052, 0.035], [8.6, 0.060, 0.045]],
    coat: [[0, 0.017], [1, 0.019], [2, 0.020], [3, 0.020], [4, 0.020], [5, 0.019], [6, 0.021], [7, 0.019], [8, 0.019], [9, 0.019], [10, 0.020], [11, 0.021], [11.9, 0.022]],
    bellong: [[0, 0.016], [1, 0.018], [2, 0.020], [3, 0.021], [4, 0.022], [5, 0.022], [6, 0.026], [7, 0.032, 0.01], [8, 0.042, 0.025], [9, 0.056, 0.04], [10, 0.070, 0.06], [10.8, 0.080, 0.07]],
  }
  const lastRing = (list) => list.at(-1)[0]
  // the turned edge of a sleeve, so one looks into cloth and not into nothing
  function hemIn(s, ring, zone, a, d) { const flip = flipOf(s), i = Math.min(NA - 2, Math.floor(a)), c = flip(lerp(armC[i], armC[i + 1], a - i)); const inner = ring.map((v) => vert(lerp(V[v], c, d), W[v])); for (let j = 0; j < 8; j++) towards([ring[j], ring[(j + 1) % 8], inner[(j + 1) % 8], inner[j]], zone, flip(norm(sub(armC[i + 1], armC[i])))) }

  // ---- a garment for the upper body -------------------------------------------
  // spec: low (row of the hem), off(u,j), neck (heights) or edge(u, side) for the front opening
  function shell(spec) {
    const { low, zone, off, sleeveless } = spec, holes = { L: null, R: null }, record = { L: [], R: [] }
    const rows = []; for (let u = Math.ceil(low + 0.01); u <= RT; u++) rows.push(u); if (low < rows[0]) rows.unshift(low)
    for (const s of ['L', 'R']) {
      const sign = s === 'L' ? 1 : -1, half = spec.fine ? 0.5 : 1, cols = []
      for (let j = 0; j <= 8.001; j += half) cols.push(j)
      const grid = rows.map((u) => {
        const e = spec.edge ? spec.edge(u, s) : 0
        const line = [...(spec.edge ? [e] : []), ...cols.map((j) => (spec.edge ? (j === 0 ? Math.max(0, e) : Math.max(j, Math.min(8, e + 0.12 * j))) : j))]
        return line.map((jj) => {
          let uu = u, j = jj
          if (spec.neck) { uu = Math.min(u, neckAt(spec.neck, jj)) }
          if (sleeveless && uu >= 8) { const arm = uu < 8.5 ? 0.06 : uu < 9.5 ? 0.38 : uu < 10.5 ? 0.28 : 0, low = uu < 8.5; if (Math.abs(j - 3) < 0.01) { j = 3 - arm; if (low) uu = 7.82 } if (Math.abs(j - 5) < 0.01) { j = 5 + arm; if (low) uu = 7.82 } if (low && Math.abs(j - 4) < 0.01) uu = 7.45; /* the armhole is round, not a step */ if (Math.abs(j - 4) < 0.01 && uu >= 9.9) uu = Math.max(uu, 10.42); else if ((Math.abs(j - 2.72) < 0.01 || Math.abs(j - 5.28) < 0.01) && uu >= 9.9 && uu < 10.42) uu = 10.36 }
          let d = off(uu, j), p = skinAt(uu, sign * j, d)
          if (spec.shape) p = spec.shape(p, uu, j, sign)
          const g = (hash(u * 3.1, j * 2.7 + 5, sign * 0 + (spec.salt ?? 1)) - 0.5) * (spec.jitter ?? 0.004); if (jj > 0.4 && jj < 7.6 && uu < 10) p = add(p, mul(norm(at(N, uu, sign * j)), g))
          return vert(p, bodyW(p, uu, sign * j))
        })
      })
      const k0 = spec.edge ? 1 : 0, ci = (j) => k0 + Math.round(j / half)
      for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < grid[r].length - 1; c++) {
        const j = c < k0 ? 0 : (c - k0) * half
        if (rows[r] >= 8 && rows[r] < 10 && j >= 3 && j < 5) continue
        out([grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]], typeof zone === 'function' ? zone(rows[r], j, s) : zone, mid(Math.min(rows[r] + 0.5, 10)), (Math.floor(rows[r]) + c - k0) & 1)
      }
      const find = (u) => grid[rows.indexOf(u)]
      if (!spec.neck || spec.neck[2] > 10) holes[s] = ARM.map(([i, j]) => find(i)[ci(j)])
      // the thickness of the cloth along its open edges
      const lip = (list) => { const inner = list.map((v) => vert(add(lerp(V[v], [0, V[v][1], tc[9][2]], 0.07), [0, -0.001, 0]), W[v])); for (let q = 0; q < list.length - 1; q++) towards([list[q], list[q + 1], inner[q + 1], inner[q]], spec.lip ?? (typeof zone === 'function' ? zone(9, 0, s) : zone), [0, 1, 0.2]) }
      lip(grid.at(-1))
      record[s] = { grid, rows, k0 }
    }
    return { holes, record }
  }

  // ---- plates: lapels, flaps, buttons, all standing a little off the cloth -----
  // pts: [u, j, height above the skin]
  function plate(pts, zone, thick, wrapY) {
    const top_ = pts.map(([u, j, d]) => { const p = skinAt(u, j, d); return vert(p, bodyW(p, u, j)) }), low = pts.map(([u, j, d]) => { const p = skinAt(u, j, d - thick); return vert(p, bodyW(p, u, j)) })
    const c = mean(top_.map((v) => V[v])), inside = [c[0] * 0.3, c[1], tc[7][2]]
    for (let k = 1; k + 1 < top_.length; k++) out([top_[0], top_[k], top_[k + 1]], zone, inside)
    const dir = sub(c, inside)
    for (let k = 0; k < top_.length; k++) { const a = top_[k], b = top_[(k + 1) % top_.length], d = low[(k + 1) % top_.length], e = low[k]; const m = mean([V[a], V[b]]); towards([a, b, d, e], zone, sub(m, c)) }
    return top_
  }
  function button(u, j, d, size = 0.0085) {
    const c = skinAt(u, j, d), n = norm(at(N, u, j)), x = norm(cross([0, 1, 0], n)), y = cross(n, x), w = bodyW(c, u, j)
    const ring = Array.from({ length: 6 }, (_, k) => vert(add(c, add(mul(x, Math.cos(k * 1.0472) * size), mul(y, Math.sin(k * 1.0472) * size))), w)), rim = ring.map((v) => vert(add(lerp(V[v], c, 0.25), mul(n, 0.006)), w)), tip = vert(add(c, mul(n, 0.0075)), w)
    for (let k = 0; k < 6; k++) { towards([ring[k], ring[(k + 1) % 6], rim[(k + 1) % 6], rim[k]], ZONE.metal, sub(V[ring[k]], c)); towards([rim[k], rim[(k + 1) % 6], tip], ZONE.metal, n) }
  }
  // A band all the way round, at a row of the body.
  function band(u, high, d, zone, w = null) {
    const lo = [], hi = [], n = 16
    for (let j = 0; j < n; j++) { const a = skinAt(u, j, d), b = add(skinAt(u, j, d), [0, high, 0]), wi = bodyW(mean([a, b]), u, j); lo.push(vert(a, wi)); hi.push(vert(b, wi)) }
    strip(lo, hi, zone, mid(u))
    const inL = lo.map((v) => vert(lerp(V[v], mid(u), 0.1), W[v])), inH = hi.map((v) => vert(lerp(V[v], mid(u), 0.1), W[v]))
    for (let j = 0; j < n; j++) { towards([hi[j], hi[(j + 1) % n], inH[(j + 1) % n], inH[j]], zone, [0, 1, 0]); towards([lo[j], lo[(j + 1) % n], inL[(j + 1) % n], inL[j]], zone, [0, -1, 0]) }
    if (zone === ZONE.accent) button(u + 0.3, 0, d + 0.001, 0.014)
  }

  // ---- what hangs from the hips -------------------------------------------------
  function hangW(p) {
    const y = p[1], knee = J.knee[1]
    if (y > hipY) return w2(B.hips, B.spine, smooth(hipY, spineY + 0.05, y))
    const left = smooth(-0.07 - 0.10 * smooth(knee + 0.1, 0.05, y), 0.07 + 0.10 * smooth(knee + 0.1, 0.05, y), p[0]), s = left >= 0.5 ? 'L' : 'R', down = smooth(hipY, hipY - 0.13, y)
    // low between the legs both shins share the cloth, so a long hem never tears
    if (y < knee - 0.10 && Math.abs(left - 0.5) < 0.46) return w2(B['shin.L'], B['shin.R'], 1 - left)
    if (y < knee - 0.05) return w2(B['thigh.' + s], B['shin.' + s], smooth(knee + 0.04, knee - 0.12, y))
    if (Math.abs(left - 0.5) < 0.34 && down > 0.6) return w2(B['thigh.L'], B['thigh.R'], 1 - left)
    return w2(B.hips, B['thigh.' + s], down)
  }
  const floorTo = (share, from) => Math.max(0.018, from * (1 - share))
  // widest outline of hips and legs from a height downwards, by angle
  function girth(j, y) {
    const zc = tc[1][2]; let r = 0
    for (let i = 0; i <= 6; i++) if (T[i][0][1] >= y - 0.05) { const p = at(T, i, j), q = Math.hypot(p[0], p[2] - zc); r = Math.max(r, T[i][0][1] < y + 0.06 || i < 3 ? q : 0) }
    if (y < T[1][0][1]) { const th = (j / 16) * Math.PI * 2; r = Math.max(r, Math.hypot((Math.abs(J.knee[0]) + 0.058) * Math.sin(th), 0.082 * Math.cos(th))) }
    return r
  }
  function skirtMesh(k, zone) {
    const usual = k.from ?? (male ? 4 : 5.55), waist = jacket && jacket.low <= 3 && !k.from ? 4.55 : usual, wy = at(T, waist, 0)[1], wy0 = at(T, usual, 0)[1], zc = tc[1][2], hem = (th) => floorTo(k.hem, wy0) + (k.slant ? k.slant(th) : 0)
    const pl = k.pleats ?? 0, NN = pl ? Math.max(24, pl * 4) : 24, low = floorTo(k.hem, wy0), n = Math.max(3, Math.round((wy - low) / 0.078))
    const width = new Array(NN).fill(0), rows = [], pulls = []
    for (let i = 0; i <= n; i++) {
      const t = i / n, ring = []
      for (let q = 0; q < NN; q++) {
        const th = (q / NN) * Math.PI * 2, j = (q / NN) * 16, y = mixn(wy, hem(th), t)
        if (i === 0) { const p = skinAt(waist, j, k.off ?? (jacket ? 0.002 : 0.009)); width[q] = Math.hypot(p[0], p[2] - zc); ring.push(vert(p, hangW(p))); continue }
        width[q] = Math.max(width[q], girth(j, y) + (jacket ? 0.005 : 0.013))
        // pleats: a broad outer panel and a tucked inner one, opening towards the hem
        const phase = pl ? Math.floor((q * pl * 4) / NN) % 4 : 0, fold = pl ? (k.fold ?? 0.02) * Math.pow(jacket ? Math.max(0, t - 0.20) / 0.80 : t, 0.75) * [0.55, 0.55, -1, -0.35][phase] : (hash(i, q, 9) - 0.5) * 0.008
        const flare = k.flare * (jacket ? Math.max(0, t - 0.22) / 0.78 : Math.pow(t, 1.12)), r = width[q] + flare * (0.88 + 0.12 * Math.abs(Math.cos(th))) + fold, turn = pl ? [0.10, -0.10, 0, 0.22][phase] * (6.283 / NN) * (phase === 3 ? 1 : 1) : 0
        const p = [Math.sin(th + turn) * r, y + (pl ? [0, 0, 0.010, 0.006][phase] * t : 0), zc + Math.cos(th + turn) * r], v = vert(p, hangW(p))
        const loose = (flare * 0.85 + Math.max(0, fold) * 0.6)
        M.gather.set(v, [-Math.sin(th) * loose, 0, -Math.cos(th) * loose * (Math.cos(th) > 0 ? 1 : 0.7)])
        if (pl) M.shade.set(v, [0, 0, 0.95, 0.5][phase] * Math.min(1, 0.35 + t))
        ring.push(v)
      }
      rows.push(ring)
    }
    const slitAt = k.slit ? Math.round(NN * 0.115) : -1
    for (let i = 0; i < n; i++) for (let q = 0; q < NN; q++) {
      if (q === slitAt && i >= n * 0.42) continue
      out([rows[i][q], rows[i][(q + 1) % NN], rows[i + 1][(q + 1) % NN], rows[i + 1][q]], zone, [0, V[rows[i][q]][1], zc], pl ? 0 : (i + q) & 1)
    }
    // hem with some thickness
    const inner = rows[n].map((v) => { const u = vert(add(lerp(V[v], [0, V[v][1], zc], 0.035), [0, 0.004, 0]), W[v]); if (M.gather.has(v)) M.gather.set(u, M.gather.get(v)); return u })
    for (let q = 0; q < NN; q++) if (q !== slitAt) towards([rows[n][q], rows[n][(q + 1) % NN], inner[(q + 1) % NN], inner[q]], zone, [0, -1, 0])
    cloth.push({ grid: rows, closed: true, follow: inner.map((v, q) => [v, rows[n][q]]), slit: slitAt, slitRow: Math.ceil(n * 0.42) })
    if (k.over) { // a second layer laid across the front, as in the shift dress
      const a = [[5.4, -3.2], [5.0, 0.6], [1.4, 3.0], [0.2, 2.2], [0.9, -0.4], [2.6, -3.4]]
      plate(a.map(([u, j]) => [u, j, 0.026]), zone, 0.012)
    }
    return { low, rows }
  }

  // ---- collars ----------------------------------------------------------------
  const neckY = T[RT][4][1], nb = base.neck[0], nbC = mean(nb)
  function ringAround(high, d, from, to, steps, lean = 0, taper = 0) { // points round the neck between two columns
    const o = []
    for (let k = 0; k <= steps; k++) { const j = mixn(from, to, k / steps), jj = ((j % 16) + 16) % 16, a = Math.floor(jj), r = lerp(T[RT][a], T[RT][(a + 1) % 16], jj - a), n = norm([r[0] - nbC[0], 0, r[2] - nbC[2]]); const end = Math.min(k, steps - k), tp = taper ? [0.25, 0.75, 1][Math.min(2, end)] : 1; o.push(vert(add(r, [n[0] * d, high * tp + lean * Math.cos((jj / 16) * 6.283), n[2] * d]), w2(B.chest, B.neck, clamp(0.25 + high * 6, 0, 0.7)))) }
    return o
  }
  // A collar that is turned down: up the neck, over the fold, and lying on the cloth below it.
  // `on(u, j, side, lift)` is the surface it lies on, `edge(u, side)` the front opening,
  // `tip` [row, columns past the edge] the point of each leaf, `high` the fold, `fall` how far it comes down.
  function collar({ on, edge, zone, high, fall, tip, d = 0.010, lift = 0.010, start = 10.9 }) {
    const back = {}
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1, wn = (h) => w2(B.chest, B.neck, clamp(0.30 + h * 7, 0, 0.75)), e0 = edge(start, s), jn = Math.max(edge(11, s), 0.2)
      const ringP = (j, h, o) => { const jj = (((sg * j) % 16) + 16) % 16, a = Math.floor(jj), q = lerp(T[RT][a], T[RT][(a + 1) % 16], jj - a), n = norm([q[0] - nbC[0], 0, q[2] - nbC[2]]); return [q[0] + n[0] * o, q[1] + h, q[2] + n[2] * o] }
      // down from the neck over the cloth, by length and not by rows
      const down = (j, len) => { let u = 11, p = on(u, j, s, lift), l = 0; while (u > 9.2) { const q = on(u - 0.05, j, s, lift), k = Math.hypot(...sub(q, p)); if (l + k >= len) break; l += k; u -= 0.05; p = q } return [p, u] }
      const js = [jn + (2.9 - jn) * 0.45, 2.9, 3.7, 4.6, 5.7, 6.9, 8], hs = [0.50, 0.78, 0.92, 1, 1, 1, 1], lens = [0.98, 0.94, 0.90, 0.92, 0.98, 1, 1]
      const foot = [], foldL = [], mid_ = [], out_ = [], rim = []
      const tipJ = e0 + tip[1], p0 = on(start, e0 + 0.02, s, lift * 0.7), pt = on(tip[0], tipJ, s, lift)
      foot.push(vert(on(start, e0 + 0.10, s, 0.001), bodyW(p0, start, sg * e0))); foldL.push(vert(p0, bodyW(p0, start, sg * e0))); out_.push(vert(pt, bodyW(pt, tip[0], sg * tipJ))); { const m = add(lerp(p0, pt, 0.5), [0, 0.001, 0.005]); mid_.push(vert(m, bodyW(m, (start + tip[0]) / 2, sg * (e0 + tipJ) / 2))) } rim.push(vert(on(tip[0], tipJ, s, lift - 0.011), W[out_[0]]))
      js.forEach((j, k) => {
        const h = high * hs[k], f = ringP(j, h, d + 0.003), [o, u] = down(k === 0 ? Math.max(j, (tipJ + 2.9) / 2) : j, fall * lens[k]), w = bodyW(o, u, sg * j), m = add(lerp(f, o, 0.42), mul(norm([f[0] - nbC[0], 0.012, f[2] - nbC[2]]), 0.007))
        foot.push(vert(ringP(j, 0.002, d - 0.005), wn(0))); foldL.push(vert(f, wn(h))); mid_.push(vert(m, w2(B.chest, B.neck, 0.30))); out_.push(vert(o, w)); rim.push(vert(on(u, j, s, lift - 0.011), w))
      })
      const c = [nbC[0], nbC[1] - 0.05, nbC[2] - 0.01], run = (p, q, dark) => { for (let k = 0; k + 1 < p.length; k++) out([p[k], p[k + 1], q[k + 1], q[k]], zone, c, k & 1); if (dark) for (const v of q) M.shade.set(v, dark) }
      for (let k = 0; k + 1 < foot.length; k++) towards([foot[k], foot[k + 1], foldL[k + 1], foldL[k]], zone, sub(nbC, V[foldL[k]]))
      run(foldL, mid_); run(mid_, out_); run(out_, rim, 0.55)
      towards([foldL[0], mid_[0], out_[0], rim[0], foot[0]], zone, [0, 0, 1]); back[s] = { foldL, out_ }
    }
  }
  function standCollar(high, zone, d, open, flare, point = 0) {
    const n = open ? 12 : 16, from = open, to = 16 - open
    const a = ringAround(-0.012, d + 0.004, from, to, n), b = ringAround(high * 0.5, d + flare * 0.4, from, to, n, 0, open), c = ringAround(high, d + flare, from, to, n, -point, open), inn = ringAround(high - 0.004, d + flare - 0.010, from, to, n, -point, open), deep = ringAround(0.0, d - 0.004, from, to, n)
    strip(a, b, zone, nbC, false); strip(b, c, zone, nbC, false); for (let k = 0; k < n; k++) { towards([c[k], c[k + 1], inn[k + 1], inn[k]], zone, [0, 1, 0]); towards([inn[k], inn[k + 1], deep[k + 1], deep[k]], zone, sub(nbC, V[inn[k]])) }
    if (open) for (const [p, q, r, s_] of [[a[0], b[0], c[0], inn[0]], [a[n], b[n], c[n], inn[n]]]) { towards([p, q, s_, deep[p === a[0] ? 0 : n]], zone, [0, 0, 1]); towards([q, r, s_], zone, [0, 0, 1]) }
  }

  // ---- shirt, top or dress bodice -------------------------------------------------
  const topZone = ZONE[look.shirtZone ?? (top && top.zone) ?? (male ? 'shirt' : 'top')]
  const handsBare = { L: 0, R: 0 }
  const joinHand = {}
  let sleevesDone = false
  if (male && !(jacket && jacket.closed && false)) {
    const st = look.shirt, fromRow = jacket ? 5 : 2
    const neck = SHIRT[st] ?? [11, 11, 11, 11]
    const blouse = jacket || look.vest ? 0.002 : st === 'turtle' ? 0.007 : 0.012
    const sh = shell({ low: jacket || look.vest ? 4 : st === 'shirt' ? 3.85 : 3.2, zone: st === 'dark' || st === 'turtle' ? topZone : topZone, neck, off: (u) => (look.vest || jacket ? 0.003 : 0.005) + (jacket ? 0 : blouse * smooth(9.5, 5, u)), jitter: jacket || look.vest ? 0 : 0.006, salt: 4 })
    if (!jacket) {
      for (const s of ['L', 'R']) { const list = SLEEVES[look.sleeves ?? 'short'], r = sleeve(s, list, topZone, sh.holes[s], { fold: 0.006 }); hemIn(s, r, topZone, lastRing(list), 0.22); handsBare[s] = lastRing(list); if (look.sleeves === 'elbow') cuffBand(s, lastRing(list) - 0.7, lastRing(list) + 0.1, 0.021, topZone) }
      sleevesDone = true
    }
    if (st === 'turtle') standCollar(0.034, topZone, 0.010, 0, 0.002)
    if (st === 'dark') standCollar(0.020, topZone, 0.010, 0, 0.002)
    if (st === 'tie' || st === 'bow' || st === 'shirt' || st === 'open') {
      const o = st === 'open' ? 1.15 : st === 'shirt' ? 0.55 : 0.16, lay = (look.vest || jacket ? 0.003 : 0.006)
      collar({ on: (u, j, s, lift) => skinAt(u, (s === 'L' ? 1 : -1) * j, lay + lift), edge: () => o, zone: topZone, high: 0.026, fall: 0.036, tip: [st === 'open' ? 9.45 : 9.72, st === 'open' ? 0.95 : 1.0], d: 0.006, lift: 0.006 })
    }
    if (st === 'shirt' || (st === 'tie' && look.vest)) for (const u of [9, 8, 7, 6, 5, 4]) if (st === 'shirt') button(u, 0.0, 0.020, 0.0055)
    if (st === 'tie') {
      const w = 0.35; plate([[10.75, -0.42, 0.017], [10.75, 0.42, 0.017], [10.1, 0.26, 0.021], [10.1, -0.26, 0.021]], ZONE.accent, 0.010)
const tie = [[10.12, 0.24, 0.021], [9.5, 0.29, 0.021], [8.9, 0.34, 0.020], [8.3, 0.39, 0.020], [7.7, 0.43, 0.019], [7.1, 0.46, 0.018], [6.5, 0.47, 0.017]].map(([u, w, d]) => [u, w, look.vest && u < 8 ? 0.0095 : d]), end = tie.at(-1)
      for (let q = 0; q + 1 < tie.length; q++) { const [u, w, d] = tie[q], [u2, w2_, d2] = tie[q + 1]; plate([[u, -w, d], [u, 0, d + 0.003], [u, w, d], [u2, w2_, d2], [u2, 0, d2 + 0.003], [u2, -w2_, d2]], ZONE.accent, 0.012) }
      if (!look.vest) plate([[end[0], -end[1], end[2]], [end[0], end[1], end[2]], [6.0, 0, 0.016]], ZONE.accent, 0.012)
    }
    if (st === 'bow') for (const s of [1, -1]) plate([[10.7, 0, 0.020], [10.95, s * 0.95, 0.024], [10.35, s * 0.95, 0.024], [10.5, 0, 0.020]], ZONE.dark, 0.012)
  }
  if (!male && top) {
    const under = !!jacket, neck = NECK[top.neck], bare = !top.sleeve
    const sh = shell({ low: skirt || trousers ? (under ? 4.4 : 5.2) : 2, zone: topZone, neck, sleeveless: bare && neck[2] > 10, off: (u, j) => (under ? 0.0055 : 0.0065 + 0.004 * smooth(6, 7, u) * smooth(9.5, 8.6, u)), jitter: under ? 0 : 0.0015, salt: 7 })
    if (!under) {
      for (const s of ['L', 'R']) {
        const flip = flipOf(s)
        if (top.sleeve === 'off') { const r = sleeve(s, [[0.55, 0.013], [1.0, 0.017], [1.7, 0.015]], topZone, null, {}); hemIn(s, r, topZone, 1.7, 0.2); handsBare[s] = -1; continue }
        if (!top.sleeve) { handsBare[s] = -1; if (sh.holes[s]) { const h = sh.holes[s], inn = h.map((v) => vert(add(lerp(V[v], flip(add(armC[0], [-0.03, 0, 0])), 0.16), [0, -0.002, 0]), W[v])); for (let j = 0; j < 8; j++) towards([h[j], h[(j + 1) % 8], inn[(j + 1) % 8], inn[j]], topZone, flip([1, 0.3, 0])) } continue }
        const list = SLEEVES[top.sleeve], r = sleeve(s, list, topZone, sh.holes[s], { fold: 0.004 })
        hemIn(s, r, topZone, lastRing(list), top.sleeve === 'bell' ? 0.12 : 0.25); handsBare[s] = lastRing(list)
      }
      sleevesDone = true
    }
    if (top.neck === 'off') { const e = 0.013; const r1 = [], r2 = []; for (let j = 0; j < 16; j++) { const u = 9.10, p = skinAt(u, j, 0.0125), q = skinAt(u - 1.05, j, 0.0195); r1.push(vert(p, bodyW(p, u, j))); r2.push(vert(q, bodyW(q, u - 1.05, j))) } for (let j = 0; j < 16; j++) if (!(j === 3 || j === 4 || j === 11 || j === 12)) out([r1[j], r1[(j + 1) % 16], r2[(j + 1) % 16], r2[j]], ZONE.accent, mid(8.5), j & 1) }
    if (top.straps) for (const s of [1, -1]) { // straight over the shoulder, from the front edge to the back edge, lying on the skin
      const front = skinAt(neck[1] - 0.12, 1.85, 0.008), back = skinAt(neck[3] - 0.05, 6.35, 0.008), n = 13, wide = 0.0046, at_ = [(front[0] + back[0]) / 2, mixn(front[1], back[1], 0.5), mixn(front[2], back[2], 0.5)]
      const a0 = Math.atan2(front[1] - at_[1], front[2] - at_[2]), a1 = Math.atan2(back[1] - at_[1], back[2] - at_[2]) + (Math.atan2(back[1] - at_[1], back[2] - at_[2]) < a0 ? Math.PI * 2 : 0), best = new Array(n).fill(null)
      for (let u = 7.4; u < 11; u += 0.12) for (let j = 1; j <= 7; j += 0.15) { const p = skinAt(u, j, 0.0045), an = Math.atan2(p[1] - at_[1], p[2] - at_[2]), k = ((an < a0 - 0.3 ? an + Math.PI * 2 : an) - a0) / (a1 - a0) * (n - 1), q = Math.round(k); if (q < 0 || q >= n) continue
        const x = front[0] + (back[0] - front[0]) * (q / (n - 1)), off = Math.abs(p[0] - x); if (off > 0.011 || Math.abs(k - q) > 0.5) continue; const r = Math.hypot(p[1] - at_[1], p[2] - at_[2]); if (!best[q] || r > best[q].r) best[q] = { r, u, j } }
      const rs = best.map((q, k) => q?.r ?? null); for (let k = 0; k < n; k++) if (rs[k] === null) { const l = rs.slice(0, k).findLast((v) => v !== null), h = rs.slice(k).find((v) => v !== null); rs[k] = l === undefined ? h : h === undefined ? l : (l + h) / 2 }
      const a = [], c = []; for (let k = 0; k < n; k++) { const r = k && k < n - 1 ? Math.max(rs[k], (rs[k - 1] + rs[k + 1]) / 2) : rs[k], an = a0 + (a1 - a0) * (k / (n - 1)), x = front[0] + (back[0] - front[0]) * (k / (n - 1)), q = best[k] ?? best.slice(k).find(Boolean) ?? best.slice(0, k).findLast(Boolean)
        for (const [list, d] of [[a, -wide], [c, wide]]) { const p = [s * (x + d), at_[1] + Math.sin(an) * r, at_[2] + Math.cos(an) * r]; list.push(vert(p, bodyW(p, q.u, s * q.j))) } }
      for (let k = 0; k < n - 1; k++) out([a[k], a[k + 1], c[k + 1], c[k]], topZone, [s * at_[0], at_[1], at_[2]])
    }
    if (top.collar === 'funnel') standCollar(0.072, topZone, 0.010, 0, 0.030, 0.014)
    if (top.collar === 'polo') standCollar(0.040, topZone, 0.009, 0, 0.002)
    if (top.collar === 'cowl') { // cloth lying in a loose fold round the shoulders
      const n = 16, lines = [[0.050, 0.004, -0.004], [0.060, 0.022, -0.010], [0.020, 0.050, -0.030], [-0.030, 0.060, -0.050]].map(([h, d, l], k) => ringAround(h, d + (k > 1 ? 0.012 : 0), 0, 15, 15, l))
      for (let k = 0; k < 3; k++) { strip(lines[k], lines[k + 1], topZone, [nbC[0], nbC[1] - 0.02, nbC[2]], true) }
      for (const s of [1]) plate([[9.9, -2.4, 0.040], [10.5, 1.3, 0.052], [9.7, 2.6, 0.034], [8.9, 0.6, 0.026], [9.0, -1.6, 0.026]], ZONE.accent, 0.014)
    }
  }
  function cuffBand(s, a0, a1, d, zone) { const r0 = sleeve(s, [[a0, d - 0.006]], zone, null), r1 = sleeve(s, [[a0, d]], zone, r0), r2 = sleeve(s, [[a1, d + 0.003]], zone, r1); hemIn(s, r2, zone, a1, 0.18) }

  // ---- waistcoat ------------------------------------------------------------------
  if (look.vest) {
    shell({ low: 3, zone: ZONE.top, sleeveless: true, edge: (u) => (u < 6.5 ? -0.02 : table([[6.5, 0], [9, 1.5], [10, 2.1], [11, 2.6]], u)), off: (u) => 0.015 + 0.004 * smooth(5, 3, u), jitter: 0.003 })
    for (const u of [6.2, 5.4, 4.6, 3.8]) button(u, 0.02, 0.018, 0.0075)
  }

  function k_tail(k) { return k.tail || k.peplum || (!k.band && k.low <= 3) }
  // ---- jacket or coat ------------------------------------------------------------------
  if (jacket) {
    const soft = !!k_tail(jacket), k = { ...jacket, low: soft ? Math.max(jacket.low, 2.6) : jacket.low }, fit = k.fit ?? 1, pads = k.pads ?? (male ? 0.005 : 0.003), br = k.button ?? 5.6
    // Where the front edge runs on each side: the left side lies on top when it wraps over.
    const edge = (u, s) => {
      if (k.wrap) { // one side crosses the body on a slant
        const over = s === (male ? 'L' : 'L')
        if (!over) return table([[1, -0.4], [6, -0.4], [8.4, 0.6], [10, 1.6], [11, 2.0]], u)
        return table([[1, -0.5], [2.5, -1.2], [5.2, -2.4], [6.2, -2.3], [8.6, -0.6], [10, 1.3], [11, 1.9]], u)
      }
      if (k.closed) return 0
      if (k.straight) return (k.open ?? 0.5) * table([[2, 0.85], [6, 0.9], [11, 1.5]], u)
      const lap = k.double ? (s === 'L' ? -1.25 : 0) : s === 'L' ? -0.18 : 0.0
      const topE = k.double ? 1.9 : 2.0
      if (u <= br) return k.open && !k.double ? mixn(lap, (k.open ?? 0) + 0.3, smooth(br, 1, u)) : lap + (k.double ? 0 : 0.5 * smooth(br - 1, 0, u))
      return mixn(lap, topE, Math.pow((u - br) / (11 - br), k.double ? 0.80 : 0.92))
    }
    const waistIn = (u) => smooth(9, 6, u) * smooth(3.4, 5.4, u)
    const off = (u, j) => { const b = male ? 0.019 : 0.017, w = waistIn(u); return b - w * (k.straight ? -0.006 : male ? 0.003 : 0.004) * (2 - fit) + smooth(4, 1, u) * (k.straight ? 0 : 0.010) + (skirt ? 0.017 * smooth(6.6, 4.4, u) : 0.005 * smooth(3.5, 1, u)) + (k.band && u < k.low + 1.2 ? 0.006 : 0) + (k.straight ? 0.010 * smooth(9, 7, u) * smooth(k.low, k.low + 1.5, u) : 0) }
    const shape = (p, u, j, sign) => {
      const sh = smooth(8.6, 10, u) * smooth(11.2, 10, u) * smooth(1.5, 3.2, j) * smooth(6.5, 4.8, j)
      return [p[0] + sign * pads * 0.9 * sh, p[1] + pads * 1.15 * sh, p[2]]
    }
    const layers = shell({ low: k.low, zone: ZONE.top, edge, off, shape, fine: false, jitter: k.straight ? 0.010 : 0.006, salt: 2, lip: ZONE.accent })
    // the front edges and hem get the thickness of cloth
    for (const s of ['L', 'R']) {
      const g = layers.record[s].grid, line = [...g.map((r) => r[0])], w = s === 'L' ? 1 : -1
      const inner = line.map((v) => vert(add(V[v], [w * 0.010, 0, -0.012]), W[v])); for (let q = 0; q < line.length - 1; q++) towards([line[q], line[q + 1], inner[q + 1], inner[q]], ZONE.accent, [-w, 0, 0.3])
      if (!soft) { const h = g[0], inn = h.map((v) => vert(add(lerp(V[v], [0, V[v][1], tc[1][2]], 0.10), [0, 0.004, 0]), W[v])); for (let q = 0; q < h.length - 1; q++) towards([h[q], h[q + 1], inn[q + 1], inn[q]], ZONE.top, [0, -1, 0]) }
    }
    // tails of a coat, or a short flared peplum
    const tail = soft
    if (tail) for (const s of ['L', 'R']) {
      const g = layers.record[s].grid[0], sign = s === 'L' ? 1 : -1, y0 = V[g[2]][1], yEnd = k.tail ? floorTo(k.tail, at(T, 5.6, 0)[1]) : at(T, Math.min(jacket.low, 3), 0)[1] - (k.peplum ? (male ? 0.10 : 0.09) : 0.030), n = Math.max(2, Math.round((y0 - yEnd) / (k.tail ? 0.078 : 0.058))), zc = tc[1][2], sheet = [g], follow = []
      let prev = g; const js = layers.record[s].rows, e0 = edge(js[0], s), cols = g.map((v) => { const p = V[v]; let th = Math.atan2(p[0], p[2] - zc); return { th, r: Math.hypot(p[0], p[2] - zc) } })
      for (let i = 1; i <= n; i++) {
        const t = i / n
        const ring = cols.map((c, q) => {
          const u = q / (cols.length - 1), open = (k.spread ?? (k.wrap ? 0.25 : 0.35)) * t * sign * Math.pow(1 - u, 2.5) * (k.wrap && s === 'L' ? 1.6 : 1)
          const th = c.th + open, jj = (th / 6.2832) * 16
          const slant = k.peplum && !k.tail ? (s === 'L' ? -0.10 : 0.03) * Math.pow(1 - u, 2) * (k.wrap ? 1 : 0.35) : k.wrap ? (s === 'L' ? 0.05 : -0.01) * Math.pow(1 - u, 2) : 0
          const y = mixn(y0, yEnd + slant, t)
          c.r = Math.max(c.r, girth(jj, y) + (skirt ? 0.034 : 0.024))
          const fold = (k.pleat ?? 0.005) * t * (q % 2 ? 1 : -0.6) * (q === 0 || q === cols.length - 1 ? 0 : 1), flare = (k.flare ?? (k.peplum ? 0.045 : 0.012)) * Math.pow(t, 1.1)
          const r = c.r + flare + fold + (k.wrap && s === 'L' && u < 0.4 ? 0.010 : 0), p = [Math.sin(th) * r, y, zc + Math.cos(th) * r], v = vert(p, hangW(p))
          M.gather.set(v, [-Math.sin(th) * (flare + fold) * 0.8, 0, -Math.cos(th) * (flare + fold) * 0.8]); if (k.pleat && q % 2 === 0 && q && q < cols.length - 1) M.shade.set(v, 0.7 * t); return v
        })
        for (let q = 0; q < ring.length - 1; q++) out([prev[q], prev[q + 1], ring[q + 1], ring[q]], ZONE.top, [0, V[ring[q]][1], zc], (i + q) & 1)
        const e = [prev[0], ring[0]], inn = e.map((v) => { const u = vert(add(V[v], [sign * 0.010, 0, -0.012]), W[v]); if (M.gather.has(v)) M.gather.set(u, M.gather.get(v)); return u }); towards([e[0], e[1], inn[1], inn[0]], ZONE.accent, [-sign, 0, 0.3])
        if (i > 1) follow.push([inn[0], prev[0]]); follow.push([inn[1], ring[0]]); sheet.push(ring)
        prev = ring
      }
      cloth.push({ grid: sheet, closed: false, follow, side: s, slit: -1, slitRow: 99 })
    }
    // everything that is sewn on lies on the jacket's own surface
    const on = (u, j, s, lift) => { const sg = s === 'L' ? 1 : -1; return shape(skinAt(u, sg * j, off(u, Math.abs(j)) + lift), u, Math.abs(j), sg) }
    const sew = (rows, s, zone, lift, thick = 0.009, rimShade = 0.5) => { // rows of [row, column, extra height]
      const sg = s === 'L' ? 1 : -1, put = (q, l) => { const p = on(q[0], q[1], s, l + (q[2] ?? 0)); return vert(p, bodyW(p, q[0], sg * q[1])) }, top_ = rows.map((r) => r.map((q) => put(q, lift))), c = mean(top_.flat().map((v) => V[v])), inside = [c[0] * 0.25, c[1], tc[8][2] - 0.02]
      for (let a = 0; a + 1 < top_.length; a++) for (let q = 0; q + 1 < top_[a].length; q++) out([top_[a][q], top_[a][q + 1], top_[a + 1][q + 1], top_[a + 1][q]], zone, inside, (a + q) & 1)
      const A = rows.length - 1, Q = rows[0].length - 1, ring = [...rows[0].map((_, q) => [0, q]), ...rows.slice(1).map((_, a) => [a + 1, Q]), ...rows[0].slice(0, -1).map((_, q) => [A, Q - 1 - q]), ...rows.slice(1, -1).map((_, a) => [A - 1 - a, 0])]
      const low = ring.map(([a, q]) => { const v = put(rows[a][q], lift - thick - (rows[a][q][2] ?? 0)); M.shade.set(v, rimShade); return v })
      ring.forEach(([a, q], i) => { const n = (i + 1) % ring.length, v = top_[a][q], w = top_[ring[n][0]][ring[n][1]]; towards([v, w, low[n], low[i]], zone, sub(mean([V[v], V[w]]), c)) })
      return top_
    }
    const gorge = 10.30
    // lapels: the front folded back along the roll line, broad at the chest, with a notch below the collar
    if (k.lapel) for (const s of ['L', 'R']) {
      const b0 = k.wrap ? (s === 'L' ? 5.7 : 7.6) : br + 0.05, e = (u) => edge(u, s), wide = 1.16 * k.lapel, n = 6, zone = k.satin ? ZONE.dark : ZONE.accent, rows = []
      for (let i = 0; i <= n; i++) {
        const t = i / n, u = mixn(b0, gorge, t), peak = Math.max(0, (t - 0.67) / 0.33), uo = mixn(b0, 9.45, Math.pow(t, 0.95)) + 0.42 * peak, w = wide * Math.pow(Math.min(1, t / 0.84), 0.80) * (1 + 0.16 * peak), x0 = e(u) - 0.05 * Math.min(1, t * 4), lim = (j) => Math.min(j, 2.95), puff = Math.min(1, t * 3)
        rows.push([[u, x0, 0.001 * puff], [mixn(u, uo, 0.38), lim(x0 + (e(uo) + w - x0) * 0.38), 0.009 * puff], [mixn(u, uo, 0.72), lim(x0 + (e(uo) + w - x0) * 0.72), 0.006 * puff], [uo, lim(e(uo) + w), 0.001]])
      }
      sew(rows, s, zone, 0.0075, 0.010)
    }
    if (k.collar) {
      const zone = k.satin ? ZONE.dark : k.lapel || !k.closed ? ZONE.accent : ZONE.top, tall = k.stand ? 1.55 : 1
      if (k.closed) standCollar(0.050, ZONE.top, 0.016, 0.35, 0.012, 0.006)
      else if (k.lapel) collar({ on, edge, zone, high: (male ? 0.031 : 0.027) * tall, fall: (male ? 0.054 : 0.046) * (k.stand ? 1.25 : 1), tip: [10.06, 1.16 * k.lapel * 0.62], d: 0.019, lift: 0.014, start: gorge + 0.10 })
      else collar({ on, edge, zone, high: (male ? 0.031 : 0.027) * tall, fall: (male ? 0.056 : 0.048), tip: [9.95, 1.35], d: 0.019, lift: 0.010, start: 10.95 })
    }
    for (const [u, j] of k.buttons ?? []) button(u, j, off(u, Math.abs(j)) + 0.003, 0.0105)
    if (k.zip) for (const s of k.closed ? [1] : [1, -1]) { const w = 0.10; for (let u = Math.ceil(k.low); u < 11; u++) { const e = (x) => (k.closed ? 0 : edge(x, 'L')); sew([[[u, e(u) - w], [u, e(u) + w]], [[u + 1, e(u + 1) - w], [u + 1, e(u + 1) + w]]], s > 0 ? 'L' : 'R', ZONE.metal, 0.006, 0.010, 0.2) } }
    if (k.pockets) for (const s of ['L', 'R']) {
      if (k.straight) sew([[[4.35, 1.95], [4.35, 2.15]], [[3.6, 1.75], [3.6, 1.95]], [[2.85, 1.55], [2.85, 1.75]]], s, ZONE.dark, 0.005, 0.008, 0.2)
      else sew([[[3.85, 1.45], [3.88, 2.0], [3.92, 2.55], [3.96, 3.1]], [[3.50, 1.45, 0.003], [3.50, 2.0, 0.004], [3.53, 2.55, 0.004], [3.58, 3.12, 0.003]], [[3.12, 1.48, 0.002], [3.06, 2.0, 0.003], [3.08, 2.55, 0.003], [3.2, 3.12, 0.002]]], s, ZONE.accent, 0.007, 0.010)
    }
    if (k.chest) for (const s of ['L', 'R']) {
      sew([[[8.15, 1.45], [8.15, 2.05], [8.15, 2.65]], [[7.6, 1.45], [7.6, 2.05], [7.6, 2.65]], [[7.05, 1.5], [7.05, 2.05], [7.05, 2.6]]], s, ZONE.top, 0.006, 0.010)
      sew([[[8.38, 1.40], [8.38, 2.05], [8.38, 2.70]], [[8.0, 1.42], [7.82, 2.05], [8.0, 2.68]]], s, ZONE.accent, 0.012, 0.010)
    }
    if (k.belt) band(4.7, 0.045, 0.027, ZONE.dark)
    if (k.band) { const u = k.low - 0.05; const lo = [], hi = []; for (const s of ['L', 'R']) { const g = layers.record[s].grid[0], sg = s === 'L' ? 1 : -1, a = g.map((v) => vert(add(lerp(V[v], [0, V[v][1], tc[3][2]], 0.05), [0, -0.040, 0]), W[v])); for (let q = 0; q < g.length - 1; q++) { out([g[q], g[q + 1], a[q + 1], a[q]], ZONE.accent, mid(k.low), 0) } const inn = a.map((v) => vert(lerp(V[v], [0, V[v][1], tc[3][2]], 0.09), W[v])); for (let q = 0; q < g.length - 1; q++) towards([a[q], a[q + 1], inn[q + 1], inn[q]], ZONE.accent, [0, -1, 0]) } }
    for (const s of ['L', 'R']) {
      const list = SLEEVES[k.sleeve ?? 'coat'], r = sleeve(s, list, ZONE.top, layers.holes[s], { fold: k.straight ? 0.012 : 0.007 })
      hemIn(s, r, ZONE.top, lastRing(list), k.sleeve === 'bellong' ? 0.10 : 0.30); handsBare[s] = lastRing(list) - 0.4
      if (k.cuffs) cuffBand(s, 9.9, 11.8, k.straight ? 0.021 : 0.026, ZONE.accent)
      else if (male && (look.shirt === 'tie' || look.shirt === 'bow')) cuffBand(s, 11.5, 12 - 0.02, 0.010, ZONE.shirt)
    }
  }

  // ---- bare arms and hands ---------------------------------------------------------------
  for (const s of ['L', 'R']) {
    const flip = flipOf(s), from = handsBare[s]
    // the wrist grows to the size of the hand
    const rad = (r, c) => mean(r.map((p) => [Math.hypot(...sub(p, c)), 0, 0]))[0], hs = male ? 1.06 : 0.89, rr = rad(hand.rim.map((i) => [0, hand.v[i][1] * hs, hand.v[i][2] * hs]), mean(hand.rim.map((i) => [0, hand.v[i][1] * hs, hand.v[i][2] * hs])))
    const armB = arm.map((r, a) => { const g = a === NA - 1 ? 1 : a === NA - 2 ? 0.45 : a === NA - 3 ? 0.12 : 0; if (!g) return r; const f = mixn(1, (rr * 1.0) / rad(r, armC[a]), g); const ax_ = norm(sub(J.wrist, J.elbow)), off_ = sub(armC[a], J.wrist), aside = sub(off_, mul(ax_, dot(off_, ax_))), back = a === NA - 1 ? sub(mul(ax_, -0.020 - dot(off_, ax_)), aside) : a === NA - 2 ? mul(ax_, Math.min(0, -0.040 - dot(sub(armC[a], J.wrist), ax_))) : [0, 0, 0]; return r.map((p) => add(add(armC[a], mul(sub(p, armC[a]), f)), back)) })
    const rings = armB.map((r, a) => (a + 1 < from ? null : r.map((p) => vert(flip(p), armW(a, s)))))
    if (from < 0) { const col = (j) => (s === 'L' ? j : (16 - j) % 16), h = ARM.map(([i, j]) => { const p = T[i][col(j)]; return vert(p, bodyW(p, i, col(j))) }); for (let j = 0; j < 8; j++) out([h[j], h[(j + 1) % 8], rings[0][(j + 1) % 8], rings[0][j]], ZONE.skin, mean([...h, ...rings[0]].map((v) => V[v])), j & 1) }
    for (let a = 0; a < NA - 1; a++) if (rings[a] && rings[a + 1]) for (let j = 0; j < 8; j++) out([rings[a][j], rings[a][(j + 1) % 8], rings[a + 1][(j + 1) % 8], rings[a + 1][j]], ZONE.skin, mean([...rings[a], ...rings[a + 1]].map((v) => V[v])), (a + j) & 1)
    // the hand, joined to the last loop of the arm
    const size = hs, along = norm(sub(J.wrist, J.elbow)), f = norm(sub([0, 0, 1], mul(along, along[2]))); let n = norm(cross(along, f)); if (n[0] > 0) n = mul(n, -1)
    const place = (q) => flip(add(J.wrist, add(add(mul(along, (q[0] + 0.004) * size), mul(f, (q[1] - 0.004) * size)), mul(n, q[2] * size))))
    const bone = (nm) => B[nm + '.' + s], ids = hand.v.map((q, i) => { const [a, b, t] = hand.w[i]; return vert(place(q), q[0] < 0.030 && a === 'hand' && b === 'hand' ? w2(bone('hand'), bone('forearm'), 0.50 * smooth(0.030, -0.012, q[0])) : w2(bone(a), bone(b), t)) })
    for (const t of hand.f) face(s === 'L' ? [ids[t[0]], ids[t[1]], ids[t[2]]] : [ids[t[2]], ids[t[1]], ids[t[0]]], ZONE.skin)
    const ringA = rings[NA - 1], rim = hand.rim.map((i) => ids[i]), c = flip(J.wrist), ang = (v) => { const p = sub(flip(V[v]), J.wrist); return Math.atan2(dot(p, n), dot(p, f)) }
    const A = ringA.map((v) => [ang(v), v]).sort((x, y) => x[0] - y[0]), R2 = rim.map((v) => [ang(v), v]).sort((x, y) => x[0] - y[0])
    let i = 0, j = 0; const na = A.length, nr = R2.length
    while (i < na || j < nr) { const a1 = i < na ? (i + 1 < na ? A[i + 1][0] : A[0][0] + 6.2832) : 99, r1 = j < nr ? (j + 1 < nr ? R2[j + 1][0] : R2[0][0] + 6.2832) : 99; if (a1 <= r1) { out([A[i % na][1], A[(i + 1) % na][1], R2[j % nr][1]], ZONE.skin, mean([...ringA, ...rim].map((v) => V[v]))); i++ } else { out([A[i % na][1], R2[(j + 1) % nr][1], R2[j % nr][1]], ZONE.skin, mean([...ringA, ...rim].map((v) => V[v]))); j++ } }
    joinHand[s] = { place, size }
  }

  // ---- legs -------------------------------------------------------------------------------
  const leg = base.leg, NL = leg.length, legC = leg.map((r) => mean(r)), waistU = male ? 4.05 : 5.3
  const kneeW = [0, 0, 0, 0.06, 0.22, 0.5, 0.8, 0.95, 1, 1, 1, 1]
  const legW = (a, s) => (a === 0 ? w2(B['thigh.' + s], B.hips, 0.32) : a < 3 ? one(B['thigh.' + s]) : a < 8 ? w2(B['thigh.' + s], B['shin.' + s], kneeW[a]) : a < 11 ? one(B['shin.' + s]) : w2(B['shin.' + s], B['foot.' + s], 0.35))
  const SHAPE = {
    slim: [0.012, 0.012, 0.012, 0.012, 0.013, 0.014, 0.014, 0.010, 0.010, 0.013, 0.017, 0.018], straight: [0.014, 0.016, 0.018, 0.020, 0.022, 0.024, 0.024, 0.020, 0.022, 0.030, 0.036, 0.038],
    wide: [0.014, 0.020, 0.026, 0.032, 0.038, 0.042, 0.045, 0.044, 0.050, 0.062, 0.072, 0.076], pleated: [0.022, 0.028, 0.030, 0.029, 0.028, 0.027, 0.025, 0.018, 0.017, 0.019, 0.021, 0.021], jogger: [0.018, 0.022, 0.023, 0.023, 0.024, 0.025, 0.024, 0.019, 0.020, 0.024, 0.018, 0.010],
  }
  const crotch = (zone, d) => {
    const fr = T[0][0], bk = T[0][8]; return [0.25, 0.5, 0.75].map((t) => { const p = lerp(bk, fr, t); p[1] -= (male ? 0.030 : 0.022) * Math.sin(t * Math.PI) ** 0.6 + d; p[0] = 0; return vert(p, one(B.hips)) })
  }
  if (trousers) {
    const zone = ZONE[trousers.zone ?? 'bottom'], shp = SHAPE[trousers.shape], us = male ? [0, 1, 2, 3, waistU] : [0, 1, 2, 3, 4, waistU]
    const grid = us.map((u) => Array.from({ length: 16 }, (_, j) => { const p = skinAt(u, j, u < 1 ? 0.010 : jacket ? table([[1, Math.min(shp[0], 0.012)], [2.5, 0.006], [5, 0.004]], u) : table([[1, shp[0]], [3, 0.010], [5, 0.007]], u)); return vert(p, bodyW(p, u, j)) }))
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < 16; j++) out([grid[i][j], grid[i][(j + 1) % 16], grid[i + 1][(j + 1) % 16], grid[i + 1][j]], zone, mid(us[i] + 0.5), (i + (j < 8 ? j : 15 - j)) & 1)
    if (!(jacket && jacket.low < waistU - 0.6) && (!top || jacket || look.belt || trousers.zone !== 'top') && !look.vest && look.shirt !== 'tee') band(waistU - 0.35, 0.034, male && !jacket ? 0.020 : 0.013, look.belt ? ZONE.accent : zone)
    const cr = crotch(zone, 0.008)
    for (const s of ['L', 'R']) {
      const flip = flipOf(s), col = (j) => (s === 'L' ? j : (16 - j) % 16), hemA = trousers.shape === 'pleated' || trousers.shape === 'slim' ? 10.9 : 11
      let prev = [...Array.from({ length: 9 }, (_, j) => grid[0][col(j)]), ...cr], pc = null
      for (let a = 0; a < NL; a++) {
        const c = legC[a], low_ = a === NL - 1
        const ring = leg[a].map((p, j) => {
          const r = sub(p, c); r[1] = 0; const n = norm(r); let d = (jacket && a < 3 ? Math.min(shp[a], 0.011 + 0.003 * a) : shp[a]) + (a > 1 && a < 11 ? (hash(a, j, 5) - 0.45) * (trousers.shape === 'wide' ? 0.012 : 0.008) : 0)
          if (j === 0 || j === 8) d += (trousers.shape === 'jogger' ? 0.002 : 0.009) // the pressed crease
          if (trousers.shape === 'wide' || trousers.shape === 'straight') { const e = Math.max(...leg[a].map((q) => Math.hypot(q[0] - c[0], q[2] - c[2]))); d += (e - Math.hypot(r[0], r[2])) * 0.7 }
          const q = add(p, mul(n, d)); q[0] = Math.max(q[0], 0.004 + (a > 2 ? 0.004 : 0)); if (low_) q[1] = trousers.shape === 'wide' || trousers.shape === 'straight' ? 0.045 : 0.098
          return vert(flip(q), legW(a, s))
        }), cc = flip(c)
        for (let j = 0; j < 12; j++) out([prev[j], prev[(j + 1) % 12], ring[(j + 1) % 12], ring[j]], trousers.stripe && (j === 3 || j === 4) ? ZONE.accent : zone, a === 0 ? mean([...prev, ...ring].map((i) => V[i])) : lerp(pc, cc, 0.5), (a + j) & 1)
        prev = ring; pc = cc
      }
      const endC = flip(add(legC[NL - 1], [0, 0, 0])), y = V[prev[0]][1]
      if (trousers.cuff || trousers.shape === 'jogger') { // turn-up
        const d = trousers.cuff ? 0.007 : 0.002, h = 0.045, bot = prev.map((v) => { const n = norm([V[v][0] - endC[0], 0, V[v][2] - endC[2]]); return vert(add(V[v], mul(n, d)), W[v]) }), topR = bot.map((v) => vert(add(V[v], [0, h, 0]), W[v]))
        const c2 = [endC[0], y, endC[2]]; strip(bot, topR, ZONE.accent, c2); for (let j = 0; j < 12; j++) { towards([topR[j], topR[(j + 1) % 12], prev[(j + 1) % 12], prev[j]], ZONE.accent, [0, 1, 0]) } prev = bot
      }
      const inn = prev.map((v) => vert(add(lerp(V[v], [endC[0], V[v][1], endC[2]], 0.25), [0, 0.006, 0]), W[v])); for (let j = 0; j < 12; j++) towards([prev[j], prev[(j + 1) % 12], inn[(j + 1) % 12], inn[j]], zone, [0, -1, 0])
      if (trousers.cargo) { const a = 3, c = legC[a], e = Math.max(...leg[a].map((q) => q[0])) + shp[a] + 0.012, y0 = leg[2][0][1], y1 = leg[4][0][1], q = (x, y, z) => vert(flip([x, y, z]), one(B['thigh.' + s])), zz = c[2]; const f = [q(e, y0, zz + 0.045), q(e, y0, zz - 0.045), q(e, y1, zz - 0.045), q(e, y1, zz + 0.045)], b = [q(e - 0.02, y0, zz + 0.05), q(e - 0.02, y0, zz - 0.05), q(e - 0.02, y1, zz - 0.05), q(e - 0.02, y1, zz + 0.05)]; out(f, zone, flip(c)); strip(f, b, zone, flip([e - 0.02, (y0 + y1) / 2, zz])) }
    }
  }
  const skirtLow = skirt ? floorTo(skirt.hem, at(T, 5.55, 0)[1]) : jacket && jacket.tail && !trousers ? floorTo(jacket.tail, at(T, 5.6, 0)[1]) : null
  if (!trousers) for (const s of ['L', 'R']) { // bare legs, from a little above the hem
    const flip = flipOf(s), from = skirt && skirt.slit ? 0 : leg.findIndex((r) => r[0][1] < skirtLow + 0.16), slimA = look.shoes === 'boots' ? [1, 1, 1] : [0.97, 0.88, 0.74], rings = leg.map((r, a) => (a < from ? null : r.map((p) => vert(flip(lerp(legC[a], p, a >= NL - 3 ? slimA[a - NL + 3] : 1)), legW(a, s)))))
    for (let a = from; a < NL - 1; a++) for (let j = 0; j < 12; j++) out([rings[a][j], rings[a][(j + 1) % 12], rings[a + 1][(j + 1) % 12], rings[a + 1][j]], ZONE.skin, flip(lerp(legC[a], legC[a + 1], 0.5)), (a + j) & 1)
  }
  if (skirt) skirtMesh(skirt, ZONE[skirt.zone ?? 'top'])
  if (look.belt && !trousers) band(5.45, 0.030, 0.013, ZONE.accent)

  // ---- shoes ---------------------------------------------------------------------------------
  for (const s of ['L', 'R']) {
    const flip = flipOf(s), a = J.ankle, k = male ? 1.12 : 0.96, style = look.shoes, foot = B['foot.' + s], toe = B['toe.' + s], turn = 0.12
    const heel = { pumps: 0.062, boots: male ? 0.022 : 0.045, oxford: 0.018, sneaker: 0.0, flats: 0.006 }[style], pl = heel // the heel lifts the back of the foot
    const put = (x, y, z) => { const zz = z * k, xx = x * k; return flip([a[0] + xx * Math.cos(turn) + zz * Math.sin(turn), y, a[2] + zz * Math.cos(turn) - xx * Math.sin(turn)]) }
    const wt = (z) => (z > 0.115 ? one(toe) : z > 0.07 ? w2(foot, toe, 0.5) : one(foot)), sole = style === 'sneaker' ? 0.030 : style === 'boots' ? 0.020 : style === 'oxford' ? 0.014 : 0.006
    // cross sections from heel to toe: z, half width, height of the top; the foot bends down over the heel
    const P = {
      pumps: [[-0.056, 0.020, 0.052], [-0.040, 0.028, 0.056], [-0.010, 0.031, 0.030], [0.040, 0.033, 0.022], [0.085, 0.040, 0.030], [0.120, 0.037, 0.036], [0.150, 0.024, 0.028], [0.178, 0.006, 0.014]],
      flats: [[-0.058, 0.021, 0.050], [-0.040, 0.030, 0.052], [0.000, 0.034, 0.032], [0.045, 0.037, 0.026], [0.090, 0.042, 0.034], [0.125, 0.038, 0.034], [0.158, 0.022, 0.024], [0.178, 0.006, 0.014]],
      boots: [[-0.066, 0.026, 0.046], [-0.050, 0.036, 0.070], [-0.005, 0.040, 0.096], [0.045, 0.041, 0.085], [0.090, 0.046, 0.066], [0.130, 0.045, 0.056], [0.165, 0.034, 0.044], [0.188, 0.018, 0.028]],
      oxford: [[-0.066, 0.025, 0.066], [-0.048, 0.035, 0.074], [-0.005, 0.038, 0.080], [0.045, 0.040, 0.072], [0.090, 0.046, 0.056], [0.135, 0.043, 0.046], [0.172, 0.029, 0.036], [0.196, 0.012, 0.024]],
      sneaker: [[-0.070, 0.030, 0.070], [-0.050, 0.041, 0.080], [-0.005, 0.043, 0.084], [0.045, 0.045, 0.080], [0.090, 0.051, 0.064], [0.130, 0.050, 0.056], [0.165, 0.039, 0.046], [0.188, 0.022, 0.030]],
    }[style]
    const drop = (z) => pl * (1 - smooth(-0.02, 0.085, z)) // height of the sole's underside
    const secs = P.map(([z, w, h]) => {
      const y = drop(z), t = y + sole
      return { z, under: [[-1, 0], [1, 0]].map(([u]) => vert(put(u * w * 0.95, y, z), wt(z))), edge: [[-1], [1]].map(([u]) => vert(put(u * w * (style === 'sneaker' || style === 'boots' ? 1.08 : 1.02), t, z), wt(z))), up: [[-1, 0.0], [-0.92, 0.55], [-0.45, 0.96], [0, 1.03], [0.45, 0.96], [0.92, 0.55], [1, 0.0]].map(([u, v]) => vert(put(u * w, t + v * h, z), wt(z))) }
    })
    const cIn = (z) => put(0, drop(z) + 0.02, z), soleZone = style === 'sneaker' ? ZONE.shirt : style === 'pumps' || style === 'flats' ? ZONE.shoes : ZONE.dark
    for (let i = 0; i < secs.length - 1; i++) {
      const p = secs[i], q = secs[i + 1], c = cIn((p.z + q.z) / 2)
      const lowCut = (style === 'pumps' || style === 'flats') && i >= 1 && i <= 3
      for (let j = 0; j < 6; j++) { if (lowCut && j >= 2 && j <= 3) continue; out([p.up[j], p.up[j + 1], q.up[j + 1], q.up[j]], style === 'sneaker' && i >= 2 && i <= 3 && (j === 2 || j === 3) ? ZONE.accent : ZONE.shoes, c, (i + j) & 1) }
      out([p.under[0], p.under[1], q.under[1], q.under[0]], soleZone, add(c, [0, 0.05, 0]))
      for (const u of [0, 1]) { towards([p.under[u], q.under[u], q.edge[u], p.edge[u]], soleZone, sub(V[p.edge[u]], c)); towards([p.edge[u], q.edge[u], q.up[u ? 6 : 0], p.up[u ? 6 : 0]], soleZone, [0, 1, 0]) }
    }
    for (const [q, dz] of [[secs[0], -1], [secs.at(-1), 1]]) { const d = sub(put(0, 0, dz), put(0, 0, 0)); towards([...q.up], ZONE.shoes, d); towards([q.under[0], q.under[1], q.edge[1], q.edge[0]], soleZone, d); towards([q.edge[0], q.edge[1], q.up[6], q.up[0]], soleZone, [0, 1, 0]) }
    if (heel > 0.01) { // the heel itself
      const thin = style === 'pumps', z0 = -0.054, z1 = thin ? -0.022 : 0.004, w0 = thin ? 0.018 : 0.031, b = thin ? 0.42 : 0.92, zz = thin ? -0.044 : z0 + 0.004
      const t4 = [[-w0, z0], [w0, z0], [w0, z1], [-w0, z1]].map(([x, z]) => vert(put(x, drop(z) + 0.004, z), one(foot))), b4 = [[-w0 * b, zz], [w0 * b, zz], [w0 * b, thin ? zz + 0.013 : z1 - 0.003], [-w0 * b, thin ? zz + 0.013 : z1 - 0.003]].map(([x, z]) => vert(put(x, 0, z), one(foot)))
      strip(t4, b4, thin ? ZONE.shoes : ZONE.dark, put(0, 0.02, (z0 + z1) / 2)); towards(b4, ZONE.dark, [0, -1, 0])
    }
    if (style === 'pumps' || style === 'flats') { // the instep, in skin
      const line = [secs[1], secs[2], secs[3], secs[4]], ankle = 0.075 + heel * 0.8
      const z_ = [-0.036, -0.004, 0.045, 0.088], h_ = [ankle + 0.03, ankle + 0.02, 0.052 + drop(0.045) + 0.006, 0.040 + drop(0.088)], rows = z_.map((z, i) => { const w = [0.024, 0.029, 0.031, 0.034][i], y0 = drop(z) + sole + 0.002; return [[-1, 0], [-0.8, 0.62], [0, 1], [0.8, 0.62], [1, 0]].map(([u, v]) => vert(put(u * w, y0 + (h_[i] - y0) * v, z), wt(z))) })
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) out([rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]], ZONE.skin, cIn(z_[i]), (i + j) & 1)
    }
    // shaft or ankle, up to the leg
    const shaft = style === 'boots' ? (male ? 0.165 : 0.185) : style === 'sneaker' ? 0.105 : 0.100
    const base12 = Array.from({ length: 12 }, (_, j) => { const p = leg[NL - 1][j], c = legC[NL - 1]; return [p[0] - c[0], p[2] - c[2]] }), cc = legC[NL - 1]
    const ringAt = (y, d, i = NL - 1, k = 1, dz = 0) => leg[i].map((p) => { const c = legC[i], r = norm([p[0] - c[0], 0, p[2] - c[2]]); return vert(flip([c[0] + (p[0] - c[0]) * k + r[0] * d, y, c[2] + (p[2] - c[2]) * k + r[2] * d + dz]), y > 0.13 ? w2(B['foot.' + s], B['shin.' + s], 0.8) : w2(B['foot.' + s], B['shin.' + s], 0.3)) })
    const bootish = style === 'boots', yb = 0.055 + heel * 0.6
    if (bootish) { const r0 = ringAt(yb - 0.02, 0.006, NL - 1, 1.04, -0.006), r1 = ringAt(0.115, 0.009, NL - 1, 1, -0.004), r2 = ringAt(shaft, 0.012, NL - 2), r3 = ringAt(shaft - 0.002, 0.004, NL - 2), m = flip([cc[0], 0.1, cc[2]]); strip(r0, r1, ZONE.shoes, m); strip(r1, r2, ZONE.shoes, m); for (let j = 0; j < 12; j++) towards([r2[j], r2[(j + 1) % 12], r3[(j + 1) % 12], r3[j]], ZONE.shoes, [0, 1, 0]) }
    else { const cover = style === 'pumps' || style === 'flats' ? ZONE.skin : ZONE.dark, bare = cover === ZONE.skin, r0 = bare ? ringAt(yb - 0.024, 0, NL - 1, 0.60, 0.004) : ringAt(yb - 0.02, 0), r1 = ringAt(leg[NL - 1][0][1], 0, NL - 1, bare && !trousers ? 0.74 : 1), m = flip([cc[0], 0.08, cc[2]]); strip(r0, r1, cover, m); if (trousers && cover === ZONE.dark) { const r2 = ringAt(0.13, 0.001); strip(r1, r2, cover, m) } }
    if (style === 'oxford' || bootish || style === 'sneaker') for (const z of [0.030, 0.050, 0.070]) { const h = table(P.map((q) => [q[0], q[2]]), z), y = drop(z) + sole + h * 1.03 + 0.002, q = [[-0.016, -0.0035], [0.016, -0.0035], [0.016, 0.0035], [-0.016, 0.0035]].map(([x, dz]) => vert(put(x, y - Math.abs(x) * 0.25, z + dz), one(foot))); towards(q, style === 'sneaker' ? ZONE.shirt : ZONE.dark, [0, 1, 0.5]) }
  }

  // ---- head, hair, eyes ------------------------------------------------------
  {
    const H = base.head, o = V.length
    headFrom = o
    H.v.forEach((p, i) => vert(p, H.w[i] >= 0.999 ? one(B.head) : w2(B.neck, B.head, H.w[i])))
    H.f.forEach((f, i) => face(f.map((v) => v + o), H.z[i]))
    for (let i = F.length - H.f.length; i < F.length; i++) if ((Z[i] === ZONE.mouth || Z[i] === ZONE.teeth) && facing(F[i])[2] < 0) F[i] = F[i].slice().reverse()
    for (const k in H.morph) { M[k] = new Map(); for (const [i, x, y, z] of H.morph[k]) M[k].set(i + o, [x, y, z]) }
    if (H.ao) for (let i = 0; i < H.v.length; i++) M.shade.set(i + o, H.ao.charCodeAt(i) / 9 - 48 / 9)
  }
  const hairFrom = F.length
  if (!opts.noHair) {
    const o = V.length, nk = J.neck[1], cy = base.chin
    for (const p of base.hair.v) vert(p, p[1] > cy + 0.01 ? one(B.head) : w2(B.head, p[1] > nk + 0.03 ? B.neck : B.chest, clamp((cy + 0.01 - p[1]) / 0.16, 0, 0.85)))
    if (base.hair.ao) for (let i = 0; i < base.hair.v.length; i++) M.shade.set(i + o, (base.hair.ao.charCodeAt(i) - 48) / 9)
    for (const t of base.hair.f) face([t[0] + o, t[1] + o, t[2] + o], ZONE.hair)
  }
  const eyes = []
  for (const s of [1, -1]) {
    const c = [s * J.eye[0], J.eye[1], J.eye[2]], r = base.eyeR, bone = s === 1 ? B['eye.L'] : B['eye.R'], U = 14, L = 9, ids = []
    for (let i = 0; i <= L; i++) for (let j = 0; j <= U; j++) { const th = (i / L) * 1.62, ph = (j / U) * Math.PI * 2, d = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]; ids.push(vert(add(c, mul(d, r)), one(bone))); eyes.push([ids.at(-1), d]) }
    for (let i = 0; i < L; i++) for (let j = 0; j < U; j++) { const a = i * (U + 1) + j; F.push(i === 0 ? [ids[a], ids[a + U + 1], ids[a + U + 2]] : [ids[a], ids[a + U + 1], ids[a + U + 2], ids[a + 1]]); Z.push(ZONE.eye) }
  }

  // where each bone turns
  const P = [], set = (n, p) => { P[B[n]] = p }
  set('root', [0, 0, 0]); set('hips', J.hips); set('spine', J.spine); set('chest', J.chest); set('neck', J.neck); set('head', J.head); set('eye.L', J.eye); set('eye.R', mirror(J.eye))
  for (const s of ['L', 'R']) {
    const m = flipOf(s)
    set('clavicle.' + s, m(J.clav)); set('upperArm.' + s, m(J.shoulder)); set('forearm.' + s, m(J.elbow)); set('hand.' + s, m(J.wrist))
    set('thigh.' + s, m(J.thigh)); set('shin.' + s, m(J.knee)); set('foot.' + s, m(J.ankle)); set('toe.' + s, m([J.ankle[0], 0.02, J.ankle[2] + 0.10 * (male ? 1.12 : 0.96)]))
    for (const d of ['thumb', 'index', 'middle', 'ring', 'pinky']) for (const k of [1, 2]) set(d + k + '.' + s, joinHand[s].place(hand.j[d + k]))
  }
  // ---- measures for movement and cloth ------------------------------------------
  const shpT = trousers ? SHAPE[trousers.shape] : SHAPE.slim.map(() => 0), radii = (r, c) => Math.max(...r.map((p) => Math.hypot(p[0] - c[0], p[2] - c[2])))
  const legs = leg.map((r, a) => ({ c: legC[a], r: Math.max(radii(r, legC[a]) * 0.97 + shpT[a], look.shoes === 'boots' && a >= NL - 2 ? 0.066 : 0), a }))
  const hipRow = T[1], dist = (a, q) => Math.hypot(...sub(a, q)), cloth_ = trousers ? shpT[2] + 0.004 : skirt ? 0.010 : 0.002
  const sideAt = (y) => { let m = 0; for (const v of V) if (Math.abs(v[1] - y) < 0.05 && v[0] > m && v[0] < 0.5) m = v[0]; return m } // replaced below for the arms' own points
  const armSet = new Set(); W.forEach((w, i) => { if ([w[0], w[1]].some((q) => /Arm|forearm|hand|thumb|index|middle|ring|pinky/.test(BONES[q]))) armSet.add(i) })
  const garment = (y, half = 0.045) => { let m = 0; V.forEach((v, i) => { if (!armSet.has(i) && Math.abs(v[1] - y) < half) m = Math.max(m, Math.abs(v[0])) }); return m }
  // how far the arms may come in before sleeve or hand meets the clothes
  const handY = J.wrist[1] - 0.09, sleeveR = jacket ? 0.052 : 0.036; let armIn = 0.40
  for (const [y, along] of [[J.wrist[1], 1], [handY, 1.35], [J.elbow[1] - 0.06, 0.62]]) { const w = garment(y) + (along > 0.9 ? (male ? 0.040 : 0.034) : sleeveR), px = J.shoulder[0], py = J.shoulder[1], q = sub(J.wrist, J.shoulder), x0 = q[0] * along, dy = -q[1] * along, now = Math.atan2(x0, dy), r = Math.hypot(x0, dy), need = Math.asin(clamp((w - px) / r, -1, 1)); armIn = Math.min(armIn, now - need) }
  const body = {
    P, cloth: cloth_, legs, thigh: dist(J.knee, J.thigh), shin: dist(J.ankle, J.knee), leg: dist(J.knee, J.thigh) + dist(J.ankle, J.knee), calf: Math.max(legs[7].r, legs[8].r), thighR: legs[2].r, kneeR: legs[5].r,
    seat: (() => { const s = hipRow[8][2] - J.thigh[2]; return clamp(-s * 0.72, 0.085, 0.14) })(), armIn: clamp(armIn, -0.10, 0.33), hipX: garment(J.hips[1] + 0.09, 0.02), front: Math.max(...V.filter((v, i) => !armSet.has(i) && Math.abs(v[1] - J.hips[1] - 0.02) < 0.04).map((v) => v[2])),
    pelvis: [0, 1, 2, 3].map((i) => { const r = T[i], x = Math.max(...r.map((p) => p[0])), z0 = Math.min(...r.map((p) => p[2])), z1 = Math.max(...r.map((p) => p[2])), R = (z1 - z0) / 2; return { y: r[0][1], z: (z0 + z1) / 2, x: Math.max(0.01, x - R), r: R } }),
  }
  body.P = P
  { // the outline of the dressed trunk, for arms that must not sink into it
    const free = new Set(cloth.flatMap((s) => [...s.grid.slice(1).flat(), ...s.follow.map((q) => q[0])])), n = 24, dy = 0.05, y0 = J.hips[1] - 0.02, rows = Array.from({ length: Math.ceil((J.chest[1] + 0.20 - y0) / dy) + 1 }, () => new Array(n).fill(0)), own = new Set([B.hips, B.spine, B.chest])
    const put = (p, d) => { const h = Math.round((p[1] - y0) / dy); if (h < 0 || h >= rows.length) return; const t = Math.round((Math.atan2(p[0], p[2]) / 6.2832 + 1) * n) % n; rows[h][t] = Math.max(rows[h][t], Math.hypot(p[0], p[2]) + d) }
    V.forEach((v, i) => { if (own.has(W[i][0]) && (W[i][2] < 0.02 || own.has(W[i][1])) && !free.has(i)) put(v, 0) }); for (const c of cloth) if (!c.closed) c.grid.slice(1, 3).flat().forEach((v) => put(V[v], -0.004)); T.slice(0, 9).forEach((r) => { for (let j = 0; j < 16; j += 0.5) { const a = Math.floor(j), q = lerp(r[a], r[(a + 1) % 16], j - a); put(q, 0.008) } })
    rows.forEach((r, h) => { for (let k = 0; k < 3; k++) r.forEach((x, t) => { if (!x) r[t] = Math.max(r[(t + 1) % n], r[(t + n - 1) % n]) }); if (!r.some((x) => x)) rows[h] = rows[h - 1] ? rows[h - 1].slice() : r })
    const at_ = (a, m) => [legs[a].c[0] * m, legs[a].c[1], legs[a].c[2]], thighs = []
    for (const [s, m] of [['L', 1], ['R', -1]]) for (const [a, c] of [[1, 3], [3, 5]]) thighs.push({ bone: B['thigh.' + s], a: at_(a, m), b: at_(c, m), r0: legs[a].r + 0.008, r1: legs[c].r + 0.008 })
    P.guard = { n, dy, y0, rows, thighs, trunk: [{ bone: B.hips, from: J.hips[1] - 0.05, to: J.spine[1] }, { bone: B.spine, from: J.spine[1], to: J.chest[1] }, { bone: B.chest, from: J.chest[1], to: J.chest[1] + 0.13, soft: 0.10 }], arm: (male ? 0.052 : 0.040) + (jacket ? 0.020 : 0), wrist: (male ? 0.030 : 0.024) + (jacket ? 0.010 : 0) }
    // how thick the sleeve really is, from the elbow to the wrist
    const q0 = P[B['forearm.L']], q1 = sub(P[B['hand.L']], q0), ql = q1[0] ** 2 + q1[1] ** 2 + q1[2] ** 2, sleeve = new Array(6).fill(0)
    V.forEach((v, i) => { if (W[i][0] !== B['forearm.L'] && W[i][1] !== B['forearm.L']) return; const d = sub(v, q0), u = (d[0] * q1[0] + d[1] * q1[1] + d[2] * q1[2]) / ql; if (u < -0.12 || u > 1.02) return; const k = clamp(Math.round(u * 5), 0, 5); sleeve[k] = Math.max(sleeve[k], Math.hypot(d[0] - q1[0] * u, d[1] - q1[1] * u, d[2] - q1[2] * u)) })
    P.guard.sleeve = sleeve.map((r, k) => clamp(k === 5 ? r - 0.012 : r - 0.003, P.guard.arm + (P.guard.wrist - P.guard.arm) * (k / 5), 0.095))
  }
  return { V, W, F, Z, M, P, eyes, hairFrom, cloth, body, over: trousers ? 0.010 : 0, headFrom, headCount: base.head.v.length, support: skirt ? Math.min(1, skirt.flare * 3.2) : 0.35, legW: (a, s) => legW(a, s), base: base.code, outfit: outfitId }
}

// Flat triangles with their own corners, ready for the graphics card. `own` tells which
// points are cloth: their triangles come last, and their corners are moved one by one.
export function toBuffers(person, own = null) {
  const { V, W, F, Z, M, eyes, headFrom, headCount } = person, order = F.map((_, i) => i), loose = (f) => own && F[f].every((v) => own.has(v))
  const drop = person.drop
  const list = [...order.filter((f) => !loose(f) && !(drop && drop.has(f))), ...order.filter((f) => loose(f))]
  let count = 0
  for (const f of list) count += (F[f].length - 2) * 3
  const position = new Float32Array(count * 3), skin = new Float32Array(count * 4), info = new Float32Array(count * 2), nrm = new Float32Array(count * 3), aux = new Float32Array(count * 3), corners = []
  const eyeDir = new Map(eyes)
  // Smoothed normals for skin, so a face does not break into stripes. Loose corners at the same spot count as one.
  const skinny = (z) => z === ZONE.skin || z === ZONE.lips, soft = new Map(), key = (p) => Math.round(p[0] * 2500) + ',' + Math.round(p[1] * 2500) + ',' + Math.round(p[2] * 2500), keys = V.map(key)
  F.forEach((f, fi) => {
    if (!skinny(Z[fi])) return
    const p = f.map((i) => V[i]), n = cross(sub(p[2], p[0]), sub(p[f.length > 3 ? 3 : 1], p[f.length > 3 ? 1 : 0])), k = f.length > 3 ? 1 : -1
    for (const i of f) { const s = soft.get(keys[i]) ?? [0, 0, 0]; s[0] += n[0] * k; s[1] += n[1] * k; s[2] += n[2] * k; soft.set(keys[i], s) }
  })
  let at = 0
  for (const fi of list) {
    const f = F[fi], seed = ((fi * 7919) % 1000) / 1000, free = loose(fi)
    for (let k = 1; k + 1 < f.length; k++) for (const v of [f[0], f[k], f[k + 1]]) {
      if (skinny(Z[fi])) { const s = soft.get(keys[v]), l = Math.hypot(...s) || 1; const k = (1 - 0.28 * (M.shade.get(v) ?? 0)) / l; nrm.set([s[0] * k, s[1] * k, s[2] * k], at * 3) } // the length of a soft normal carries its shade
      else if (M.shade.has(v)) nrm[at * 3] = M.shade.get(v) * 0.5
      position.set(V[v], at * 3); aux.set(V[v], at * 3); skin.set([free ? -1 : W[v][0], W[v][1], W[v][2], Z[fi]], at * 4)
      info[at * 2] = (seed + k * 0.317) % 1; info[at * 2 + 1] = v >= headFrom && v < headFrom + headCount ? v - headFrom : -1
      if (Z[fi] === ZONE.eye) aux.set(eyeDir.get(v), at * 3)
      if (free) corners.push(own.get(v))
      at++
    }
  }
  return { count, nrm, position, skin, info, aux, corners, clothFrom: count - corners.length }
}
