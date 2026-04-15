import '@umstack/core/css/image'
import { cls } from '@umstack/core'
import type { Shadow, Radius } from '@umstack/core'
import { useState, useCallback, type Ref } from 'react'

export interface ImageProps {
  src: string
  alt?: string
  fallback?: string
  shadow?: Shadow
  radius?: Radius
  width?: number | string
  height?: number | string
  loading?: 'eager' | 'lazy'
  className?: string
  ref?: Ref<HTMLDivElement>
}

export function Image({
  src,
  alt = '',
  fallback,
  shadow,
  radius,
  width,
  height,
  loading,
  className,
  ref,
}: ImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)

  const handleLoad = useCallback(() => setLoaded(true), [])
  const handleError = useCallback(() => setError(true), [])

  return (
    <div
      ref={ref}
      className={cls('img-frame', className)}
      data-shadow={shadow}
      data-radius={radius}
      data-loading={!loaded && !error ? 'true' : undefined}
    >
      {!error && (
        <img
          className="img"
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          data-radius={radius}
          data-loaded={loaded ? 'true' : undefined}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
      {error && fallback && (
        <span className="img-fallback">{fallback}</span>
      )}
    </div>
  )
}
