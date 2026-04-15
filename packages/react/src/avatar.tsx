import '@umstack/core/css/avatar'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { useState, useCallback, type ReactNode, type Ref } from 'react'

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export interface AvatarProps {
  src?: string
  alt?: string
  name?: string
  icon?: ReactNode
  fallback?: ReactNode
  color?: SemanticColor
  size?: Size
  radius?: Radius
  bordered?: boolean
  disabled?: boolean
  className?: string
  ref?: Ref<HTMLSpanElement>
}

export function Avatar({
  src,
  alt,
  name,
  icon,
  fallback,
  color,
  size,
  radius,
  bordered,
  disabled,
  className,
  ref,
}: AvatarProps) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)

  const handleLoad = useCallback(() => setImgLoaded(true), [])
  const handleError = useCallback(() => setImgError(true), [])

  const showFallback = !src || imgError

  return (
    <span
      ref={ref}
      className={cls('avatar', className)}
      data-color={color}
      data-size={size}
      data-radius={radius}
      {...(bordered ? { 'data-bordered': '' } : {})}
      data-disabled={disabled ? 'true' : undefined}
    >
      {src && !imgError && (
        <img
          className="avatar-img"
          src={src}
          alt={alt || name || ''}
          data-loaded={imgLoaded ? 'true' : undefined}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
      {showFallback && name && (
        <span className="avatar-name">{getInitials(name)}</span>
      )}
      {showFallback && !name && icon && (
        <span className="avatar-icon">{icon}</span>
      )}
      {showFallback && !name && !icon && fallback && (
        <span className="avatar-fallback">{fallback}</span>
      )}
    </span>
  )
}

export interface AvatarGroupProps {
  max?: number
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function AvatarGroup({
  max,
  className,
  children,
  ref,
}: AvatarGroupProps) {
  const childArray = Array.isArray(children) ? children : children ? [children] : []
  const visible = max != null ? childArray.slice(0, max) : childArray
  const overflowCount = max != null ? childArray.length - max : 0

  return (
    <div ref={ref} className={cls('avatar-group', className)}>
      {visible}
      {overflowCount > 0 && (
        <span className="avatar">+{overflowCount}</span>
      )}
    </div>
  )
}
