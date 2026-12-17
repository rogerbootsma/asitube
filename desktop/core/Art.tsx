import { asset } from './assets'

export function Art({ variant = 0, large = false }: { variant?: number; large?: boolean }) {
  // Original site illustrations, independent of third-party films and 3D textures.
  const tile = variant > 0 ? (variant - 1) % 4 : -1
  if (tile < 0)
    return (
      <picture className="art eclipse" aria-hidden="true">
        <source media="(max-width: 720px)" srcSet={asset('/art/mobile-v1.avif')} />
        <img
          alt=""
          src={asset('/art/eclipse-v1.avif')}
          fetchPriority={large ? 'high' : 'auto'}
          width="1900"
          height="732"
        />
      </picture>
    )
  return (
    <div aria-hidden="true" className={'art reel tile' + tile}>
      <img
        alt=""
        src={asset('/art/reel-v1.avif')}
        width="1480"
        height="833"
        loading={large ? 'eager' : 'lazy'}
        decoding="async"
      />
    </div>
  )
}
