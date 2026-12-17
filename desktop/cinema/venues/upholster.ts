import type { MeshPhongMaterial } from 'three'
import type { Frame } from '../stage'
export function upholster(
  f: Frame,
  main: MeshPhongMaterial,
  contrast: MeshPhongMaterial,
  paint?: MeshPhongMaterial,
) {
  main.color.setHex(f.interior)
  contrast.color.copy(main.color).multiplyScalar(0.24).addScalar(0.009)
  if (paint) paint.color.copy(main.color)
  main.userData.acid = contrast.userData.acid = f.trippy ? f.t : -1
  if (paint) paint.userData.acid = main.userData.acid
}
