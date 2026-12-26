import * as THREE from 'three'

// ---------------------------------------------------------------------------
// The cast: 27 fruit and vegetable characters in three levels of detail.
//   base.bin          everything for a full house: light models, small skins, eyes
//   mid.bin           finer models for the rows close by, fetched after opening
//   detail/<code>.bin the finest model and a sharp skin, fetched for a close-up
// Made by tests/chat2/audience/cast-tools from Cinema-Cast-V2.
// ---------------------------------------------------------------------------
export type Member = {
  code: string; name: string; iris: number; eyes: string[]; radius: number[]; seal: number; jaw: number
  head: number[]; jawAt: number[]; tuftAt: number[]; eyeAt: number[][]; lids: number[][]; rough: number[]
  size: number[]; low: number; cell: number; kind: number; alpha: number[]; rims: number[][][]; levels: [number, number, number, number][]
  arms: { at: number[][]; to: number[][]; thumb: number[]; girth: number; mouth: number[]; hull: number[][] }
}
export type Script = { morphs: string[]; irises: string[]; cast: Member[]; steps: number[][]; palette: number[][][] }
type Entry = { at: number; size: number }
type Pack = { head: { files: Record<string, Entry>; script?: Script }; read: (name: string) => Uint8Array<ArrayBuffer> }

export function openPack(buffer: ArrayBuffer): Pack {
  const long = new DataView(buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, long)))
  return { head, read: (name) => { const f = head.files[name]; if (!f) throw new Error('Not in this pack: ' + name); return new Uint8Array(buffer, 4 + long + f.at, f.size) } }
}
const inflate = async (b: Uint8Array<ArrayBuffer>) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
export const picture = (b: Uint8Array<ArrayBuffer>) => createImageBitmap(new Blob([b], { type: 'image/avif' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })

export type Shape = { geometry: THREE.InstancedBufferGeometry; moves: THREE.DataTexture; triangles: number; bare: number } // bare: length of the list without the arms
export const MOVES = 1024 // texels per line in the table of moving points
// Undoes pack.py: columns of differences, low and high bytes apart.
export async function openShape(packed: Uint8Array<ArrayBuffer>, [nv, ni, nd, bare]: [number, number, number, number], steps: number[], morphs: number): Promise<Shape> {
  const raw = await inflate(packed)
  let at = 0
  const words = (n: number, k: number) => {
    const out = new Int32Array(n * k)
    for (let q = 0; q < k; q++) {
      let v = 0
      for (let i = 0; i < n; i++) { const z = raw[at + i] | (raw[at + n + i] << 8); v = (v + (z & 1 ? -(z + 1) / 2 : z / 2)) & 0xffff; out[i * k + q] = v }
      at += 2 * n
    }
    return out
  }
  const bytes = (n: number, k: number) => {
    const out = new Int32Array(n * k)
    for (let q = 0; q < k; q++) { let v = 0; for (let i = 0; i < n; i++) { const z = raw[at + i]; v = (v + (z & 1 ? -(z + 1) / 2 : z / 2)) & 0xff; out[i * k + q] = v } at += n }
    return out
  }
  const signed = (v: number) => (v << 16) >> 16, [sp, sn, su, sd, sm] = steps
  const pos = words(nv, 3), nrm = words(nv, 2), uv = words(nv, 2), joint = bytes(nv, 4), weight = bytes(nv, 3), part = bytes(nv, 1), mask = bytes(nv, 1), index = words(ni, 1)
  const count = words(morphs, 1), who = words(nd, 1), dp = words(nd, 3), dn = bytes(nd, 3)
  const P = new Int16Array(nv * 4), S = new Int16Array(nv * 4), J = new Uint8Array(nv * 4), W = new Uint8Array(nv * 4)
  for (let i = 0; i < nv; i++) {
    for (let k = 0; k < 3; k++) { P[4 * i + k] = signed(pos[3 * i + k]); J[4 * i + k] = joint[4 * i + k] }
    P[4 * i + 3] = part[i] | (mask[i] << 4)
    S[4 * i] = (signed(nrm[2 * i]) * 32767) / sn; S[4 * i + 1] = (signed(nrm[2 * i + 1]) * 32767) / sn
    S[4 * i + 2] = Math.min(32767, (uv[2 * i] * 16384) / su); S[4 * i + 3] = Math.min(32767, (uv[2 * i + 1] * 16384) / su)
    J[4 * i + 3] = (joint[4 * i + 3] * 255) / 63
    W[4 * i + 1] = weight[3 * i]; W[4 * i + 2] = weight[3 * i + 1]; W[4 * i] = 255 - W[4 * i + 1] - W[4 * i + 2]; W[4 * i + 3] = (weight[3 * i + 2] * 255) / 127
  }
  // Every point gets a short list of the moves it takes part in.
  const first = new Uint32Array(nv + 1)
  for (let i = 0; i < nd; i++) first[who[i] + 1]++
  for (let i = 0; i < nv; i++) first[i + 1] += first[i]
  const lines = Math.max(1, Math.ceil(nd / MOVES)), table = new Int32Array(lines * MOVES * 4), next = first.slice(0, nv), list = new Uint32Array(nv)
  for (let m = 0, i = 0; m < morphs; m++) for (let e = i + count[m]; i < e; i++) {
    const o = 4 * next[who[i]]++, turn = (k: number) => Math.max(-255, Math.min(255, Math.round((((dn[3 * i + k] << 24) >> 24) / sm) * 80))) + 256
    for (let k = 0; k < 3; k++) table[o + k] = Math.round((signed(dp[3 * i + k]) / sd) * 1e6)
    // the number of the move, and how the surface turns, in one word
    table[o + 3] = m | (turn(0) << 5) | (turn(1) << 14) | (turn(2) << 23)
  }
  for (let i = 0; i < nv; i++) list[i] = (first[i] << 6) | (first[i + 1] - first[i])
  const moves = new THREE.DataTexture(table, MOVES, lines, THREE.RGBAIntegerFormat, THREE.IntType)
  moves.internalFormat = 'RGBA32I'; moves.needsUpdate = true
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(P, 4)); geometry.setAttribute('surface', new THREE.BufferAttribute(S, 4))
  geometry.setAttribute('joint', new THREE.BufferAttribute(J, 4)); geometry.setAttribute('weight', new THREE.BufferAttribute(W, 4, true)); geometry.setAttribute('list', new THREE.BufferAttribute(list, 1))
  geometry.setIndex(new THREE.BufferAttribute(Uint16Array.from(index), 1)); geometry.instanceCount = 0
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)
  return { geometry, moves, triangles: ni / 3, bare }
}
