import type {CSSProperties} from 'react'

// Only validated YouTube IDs can refer to a released image.
export function thumbnail(key:string, large=false) {
  if(!/^yt:[\w-]{11}$/.test(key)) throw Error('Invalid video key')
  return '/thumbnails/'+key.slice(3)+(large?'-large':'')+'.jpg'
}
export function cover(key:string, large=false) {
  return {'--film-image':'url("'+thumbnail(key,large)+'")'} as CSSProperties
}
