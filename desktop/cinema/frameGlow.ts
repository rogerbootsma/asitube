export const defaultHalo = { intensity: 100, saturation: 100, distance: 100 }
export type HaloSettings = typeof defaultHalo
export const haloRanges = [
  ['intensity','Intensity',0,200],
  ['saturation','Saturation',0,250],
  ['distance','Glow distance',20,200],
] as const

export function readHalo(): HaloSettings {
  const result={...defaultHalo}
  try {
    const saved=JSON.parse(localStorage.getItem('asi:haloSettings') || '{}')
    for (const [key,,min,max] of haloRanges) {
      if (Number.isFinite(saved[key])) result[key]=Math.max(min,Math.min(max,saved[key]))
    }
  } catch {}
  return result
}
