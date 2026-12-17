import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'

export type XYZ = [number, number, number]
export type Cage = { points: XYZ[]; faces: number[] }

// Indexed triangular manifold, standard Loop weights including open boundaries.
export function LoopSubdivision(cage: Cage, passes: 1 | 2) {
  let vertices = cage.points.map((p) => new Vector3(...p))
  let faces = cage.faces
  for (let pass = 0; pass < passes; pass++) {
    const neighbours = vertices.map(() => new Set<number>())
    const boundary = vertices.map(() => [] as number[])
    const edges = new Map<number, { a: number; b: number; opposite: number[]; index: number }>()
    function edge(a: number, b: number, c: number) {
      const key = Math.min(a, b) * vertices.length + Math.max(a, b)
      if (!edges.has(key)) edges.set(key, { a, b, opposite: [], index: vertices.length + edges.size })
      const e = edges.get(key)!
      e.opposite.push(c)
      neighbours[a].add(b)
      neighbours[b].add(a)
      return e.index
    }
    const split: number[] = []
    for (let i = 0; i < faces.length; i += 3) {
      const a = faces[i],
        b = faces[i + 1],
        c = faces[i + 2]
      const x = edge(a, b, c),
        y = edge(b, c, a),
        z = edge(c, a, b)
      split.push(a, x, z, x, b, y, z, y, c, x, y, z)
    }
    const out: Vector3[] = []
    for (const { a, b, opposite, index } of edges.values()) {
      const v = vertices[a].clone().add(vertices[b])
      if (opposite.length === 1) {
        boundary[a].push(b)
        boundary[b].push(a)
        v.multiplyScalar(0.5)
      } else {
        if (opposite.length !== 2) throw Error('Non-manifold cage')
        v.multiplyScalar(0.375)
        opposite.forEach((i) => v.addScaledVector(vertices[i], 0.125))
      }
      out[index] = v
    }
    vertices.forEach((v, i) => {
      const rim = boundary[i]
      const n = neighbours[i].size
      const w = rim.length ? 0.125 : (5 / 8 - (3 / 8 + Math.cos((2 * Math.PI) / n) / 4) ** 2) / n
      const adjacent = rim.length ? rim : [...neighbours[i]]
      out[i] = v.clone().multiplyScalar(1 - w * adjacent.length)
      adjacent.forEach((j) => out[i].addScaledVector(vertices[j], w))
    })
    vertices = out
    faces = split
  }
  const geo = new BufferGeometry()
  geo.setAttribute(
    'position',
    new Float32BufferAttribute(
      vertices.flatMap((v) => v.toArray()),
      3,
    ),
  )
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
}

// Five loops of bevelled rectangular sections with end caps. Local long axis X.
export function trimCage(): Cage {
  const points: XYZ[] = [],
    faces: number[] = []
  for (const x of [-0.5, -0.46, 0, 0.46, 0.5]) {
    const k = points.length
    for (const [y, z] of [
      [0.5, 0.36],
      [0.36, 0.5],
      [-0.36, 0.5],
      [-0.5, 0.36],
      [-0.5, -0.36],
      [-0.36, -0.5],
      [0.36, -0.5],
      [0.5, -0.36],
    ]) {
      const s = Math.abs(x) === 0.5 ? 0.8 : 1
      points.push([x, y * s, z * s])
    }
    if (k)
      for (let j = 0; j < 8; j++) {
        const a = k + j,
          b = k + ((j + 1) % 8)
        faces.push(a - 8, b - 8, a, b - 8, b, a)
      }
  }
  for (let i = 1; i < 7; i++) faces.push(0, i + 1, i, 32, 32 + i, 33 + i)
  return { points, faces }
}
