import '@umstack/core/css/avatar'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { splitProps, createSignal, type JSX, type ParentProps } from 'solid-js'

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
  icon?: JSX.Element
  fallback?: JSX.Element
  color?: SemanticColor
  size?: Size
  radius?: Radius
  bordered?: boolean
  disabled?: boolean
  class?: string
}

export function Avatar(props: AvatarProps) {
  const [local, others] = splitProps(props, [
    'src', 'alt', 'name', 'icon', 'fallback', 'color',
    'size', 'radius', 'bordered', 'disabled', 'class',
  ])

  const [imgLoaded, setImgLoaded] = createSignal(false)
  const [imgError, setImgError] = createSignal(false)

  const showFallback = () => !local.src || imgError()

  return (
    <span
      class={cls('avatar', local.class)}
      data-color={local.color}
      data-size={local.size}
      data-radius={local.radius}
      {...(local.bordered ? { 'data-bordered': '' } : {})}
      data-disabled={local.disabled ? 'true' : undefined}
      {...others}
    >
      {local.src && !imgError() && (
        <img
          class="avatar-img"
          src={local.src}
          alt={local.alt || local.name || ''}
          data-loaded={imgLoaded() ? 'true' : undefined}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
        />
      )}
      {showFallback() && local.name && (
        <span class="avatar-name">{getInitials(local.name)}</span>
      )}
      {showFallback() && !local.name && local.icon && (
        <span class="avatar-icon">{local.icon}</span>
      )}
      {showFallback() && !local.name && !local.icon && local.fallback && (
        <span class="avatar-fallback">{local.fallback}</span>
      )}
    </span>
  )
}

export interface AvatarGroupProps extends ParentProps {
  max?: number
  class?: string
}

export function AvatarGroup(props: AvatarGroupProps) {
  const [local, others] = splitProps(props, ['max', 'class', 'children'])

  return (
    <div class={cls('avatar-group', local.class)} {...others}>
      {local.children}
    </div>
  )
}
