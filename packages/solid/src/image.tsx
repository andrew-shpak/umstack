import '@umstack/core/css/image'
import { cls } from '@umstack/core'
import type { Shadow, Radius } from '@umstack/core'
import { omit, createSignal } from 'solid-js'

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
  const others = omit(props,
    'src', 'alt', 'fallback', 'shadow', 'radius',
    'width', 'height', 'loading', 'class'
  )

  const [loaded, setLoaded] = createSignal(false)
  const [error, setError] = createSignal(false)

  return (
    <div
      class={cls('img-frame', props.class)}
      data-shadow={props.shadow}
      data-radius={props.radius}
      data-loading={!loaded() && !error() ? 'true' : undefined}
      {...others}
    >
      {!error() && (
        <img
          class="img"
          src={props.src}
          alt={props.alt ?? ''}
          width={props.width}
          height={props.height}
          loading={props.loading}
          data-radius={props.radius}
          data-loaded={loaded() ? 'true' : undefined}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
        />
      )}
      {error() && props.fallback && (
        <span class="img-fallback">{props.fallback}</span>
      )}
    </div>
  )
}
