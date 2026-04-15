import '@umstack/core/css/image'
import { cls } from '@umstack/core'
import type { Shadow, Radius } from '@umstack/core'
import { splitProps, createSignal } from 'solid-js'

export interface ImageProps {
  src: string
  alt?: string
  fallback?: string
  shadow?: Shadow
  radius?: Radius
  width?: number | string
  height?: number | string
  loading?: 'eager' | 'lazy'
  class?: string
}

export function Image(props: ImageProps) {
  const [local, others] = splitProps(props, [
    'src', 'alt', 'fallback', 'shadow', 'radius',
    'width', 'height', 'loading', 'class',
  ])

  const [loaded, setLoaded] = createSignal(false)
  const [error, setError] = createSignal(false)

  return (
    <div
      class={cls('img-frame', local.class)}
      data-shadow={local.shadow}
      data-radius={local.radius}
      data-loading={!loaded() && !error() ? 'true' : undefined}
      {...others}
    >
      {!error() && (
        <img
          class="img"
          src={local.src}
          alt={local.alt ?? ''}
          width={local.width}
          height={local.height}
          loading={local.loading}
          data-radius={local.radius}
          data-loaded={loaded() ? 'true' : undefined}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
        />
      )}
      {error() && local.fallback && (
        <span class="img-fallback">{local.fallback}</span>
      )}
    </div>
  )
}
