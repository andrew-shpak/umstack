import { ref } from '@remix-run/component'
import type { Handle, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { Shadow, Radius } from '@umstack/core'
import '@umstack/core/css/image'

export interface ImageSetup {
  shadow?: Shadow
  radius?: Radius
}

export interface ImageProps {
  src: string
  alt?: string
  fallback?: string
  width?: number | string
  height?: number | string
  loading?: 'eager' | 'lazy'
  class?: string
  mix?: MixValue<HTMLDivElement>
}

export function Image(handle: Handle<ImageProps & { setup?: ImageSetup }>) {
  const setup = handle.props.setup ?? {}

  const { shadow, radius } = setup
  let failed = false

  return () => {
    const { src, alt = '', fallback, width, height, loading, class: className, mix } = handle.props
    return (
    <div
      class={cls('img-frame', className)}
      data-shadow={shadow}
      data-radius={radius}
      data-loading="true"
      mix={mix}
    >
      <img
        class="img"
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        data-radius={radius}
        mix={[
          ref((node: HTMLImageElement, signal: AbortSignal) => {
            node.addEventListener('load', () => {
              node.dataset.loaded = 'true'
              const frame = node.closest('.img-frame') as HTMLElement | null
              if (frame) frame.dataset.loading = 'false'
            }, { signal })
            node.addEventListener('error', () => {
              node.style.display = 'none'
              failed = true
              void handle.update()
              const frame = node.closest('.img-frame') as HTMLElement | null
              if (frame) frame.dataset.loading = 'false'
            }, { signal })
          }),
        ]}
      />
      {failed && fallback && <span class="img-fallback">{fallback}</span>}
    </div>
  )
  }
}
