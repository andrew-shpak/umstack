import '@umstack/core/css/avatar'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { omit, createSignal, type ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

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
  const others = omit(props,
    'src', 'alt', 'name', 'icon', 'fallback', 'color',
    'size', 'radius', 'bordered', 'disabled', 'class'
  )

  const [imgLoaded, setImgLoaded] = createSignal(false)
  const [imgError, setImgError] = createSignal(false)

  const showFallback = () => !props.src || imgError()

  return (
    <span
      class={cls('avatar', props.class)}
      data-color={props.color}
      data-size={props.size}
      data-radius={props.radius}
      {...(props.bordered ? { 'data-bordered': '' } : {})}
      data-disabled={props.disabled ? 'true' : undefined}
      {...others}
    >
      {props.src && !imgError() && (
        <img
          class="avatar-img"
          src={props.src}
          alt={props.alt || props.name || ''}
          data-loaded={imgLoaded() ? 'true' : undefined}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
        />
      )}
      {showFallback() && props.name && (
        <span class="avatar-name">{getInitials(props.name)}</span>
      )}
      {showFallback() && !props.name && props.icon && (
        <span class="avatar-icon">{props.icon}</span>
      )}
      {showFallback() && !props.name && !props.icon && props.fallback && (
        <span class="avatar-fallback">{props.fallback}</span>
      )}
    </span>
  )
}

export interface AvatarGroupProps extends ParentProps {
  max?: number
  class?: string
}

export function AvatarGroup(props: AvatarGroupProps) {
  const others = omit(props, 'max', 'class', 'children')

  return (
    <div class={cls('avatar-group', props.class)} {...others}>
      {props.children}
    </div>
  )
}
