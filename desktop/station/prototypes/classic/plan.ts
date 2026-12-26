// The floor plan. Metres, Y up, the screen towards -Z, y = 0 at the front.
// tests/chat2/classic/bake.c uses the same numbers, so bake again after a change.
export const room = { wall: 6.6, top: 7.6, front: -11.4, back: 8.1 }
// Every row is 1.8 m deep: 0.8 m of armchair and a walkway of about 0.9 m.
export const tier = { first: -3.6, pitch: 1.8, rise: 0.36, rows: 6 }
export const aisle = { from: 3.78, to: 4.98 }
export const seat = { gap: 0.9, first: -3.15, side: 5.55, depth: 1.6 }
// Not a screen but a free space on the front wall, exactly 16:9 and as large as
// the wall allows: 12 m wide. The video player is laid into it.
export const screen = { half: 6, low: 0.6, high: 7.35, z: -11.38 }
// Underside of the cornice, and the rail the curtains hang from behind it.
export const cornice = { y: 7.2, rail: 7.45 }
// The ceiling keeps its full height at the screen and comes down in three steps
// towards the back, each at a pair of columns. `room.top` is the height in front.
export const ceiling = { drop: 0.8, half: 0.27, sill: 0.1 }
export const stage = { half: 5.2, front: -9, high: 0.32 }
export const columns = [-9.6, -5.4, -1.2, 3, 7.2]
export const topAt = (z: number) => room.top - ceiling.drop * Math.max(0, Math.min(3, Math.floor((z - (columns[1] - ceiling.half)) / 4.2) + 1))
// The same in GLSL. `ledgeAt`: underside of the cornice there.
export const topGLSL = `
float topAt(float z){return ${room.top.toFixed(2)}-${ceiling.drop.toFixed(2)}*clamp(floor((z-(${(columns[1] - ceiling.half).toFixed(3)}))/4.2)+1.,0.,3.);}
float ledgeAt(float z){return topAt(z)-${(room.top - cornice.y).toFixed(2)};}
`
// How high an eye may go, so that no beam comes between it and the picture.
export const eyeTop = (z: number) => Math.min(topAt(z) - 0.35, ...columns.map((c) => c - ceiling.half).filter((e) => e < z).map((e) => { const y = topAt(e + 0.01) - ceiling.sill - 0.04; return y >= screen.high ? 99 : y - ((screen.high - y) * (z - e)) / (e - screen.z) }))
export const lampAt = { x: 6.06, y: 3.6, r: 0.13 }
export const downGrid = { x: 4.2, z: -7.5, gap: 4.2 }
export const downlights = [0, 1, 2, 3].flatMap((i) => [-1, 0, 1].map((x) => [x * downGrid.x, downGrid.z + i * downGrid.gap] as const))
export const lens = { y: 4.25, z: 8.06 }
export const stair = { deep: tier.pitch / 3, high: tier.rise / 3, first: tier.first + tier.pitch / 3 }
export const steps = Array.from({ length: 15 }, (_, k) => ({ y: stair.high * (k + 1), z: stair.first + stair.deep * k }))

// The doors at the top of both stairs, in the back wall, and the hallways behind.
// Hallway: inner and outer wall, how far the turn reaches, ends in depth, ceiling.
export const door = { x: 4.38, half: 0.72, high: 2.25, z: 8.2 }
export const hallway = { x0: 3, x1: 5.76, x2: 9.6, z0: 8.3, z1: 15.3, turn: 12.9, top: 4.7 }

export type Place = { id: number; row: number; col: number; label: string; x: number; y: number; z: number; end: boolean }
// Row by row from the front. Column 0 and 9 are the single seats by the curtains.
export const places: Place[] = Array.from({ length: tier.rows * 10 }, (_, id) => {
  const row = Math.floor(id / 10), col = id % 10
  const x = col === 0 ? -seat.side : col === 9 ? seat.side : seat.first + seat.gap * (col - 1)
  return { id, row, col, label: 'ABCDEF'[row] + (col + 1), x, y: tier.rise * row, z: tier.first + tier.pitch * row + seat.depth, end: col === 0 || col >= 8 }
})
// Height of the floor at a depth, on the seat tiers.
export const floorAt = (z: number) => tier.rise * Math.max(0, Math.min(tier.rows - 1, Math.floor((z - tier.first) / tier.pitch)))
