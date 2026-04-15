import { ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/avatar'

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export interface AvatarSetup {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  bordered?: boolean
  disabled?: boolean
}

export interface AvatarProps {
  src?: string
  alt?: string
  name?: string
  icon?: RemixNode
  fallback?: RemixNode
  class?: string
}

export function Avatar(handle: Handle, setup: AvatarSetup = {}) {
  const { color, size, radius, bordered, disabled } = setup

  return ({ src, alt, name, icon, fallback, class: className }: AvatarProps) => (
    <span
      class={cls('avatar', className)}
      data-color={color}
      data-size={size}
      data-radius={radius}
      {...(bordered ? { 'data-bordered': '' } : {})}
      data-disabled={disabled ? 'true' : undefined}
    >
      {src && (
        <img
          class="avatar-img"
          src={src}
          alt={alt || name || ''}
          mix={[
            ref((node: HTMLImageElement, signal: AbortSignal) => {
              node.addEventListener('load', () => {
                node.dataset.loaded = 'true'
              }, { signal })
              node.addEventListener('error', () => {
                node.style.display = 'none'
              }, { signal })
            }),
          ]}
        />
      )}
      {name && !src && <span class="avatar-name">{getInitials(name)}</span>}
      {!name && !src && icon && <span class="avatar-icon">{icon}</span>}
      {!name && !src && !icon && fallback && <span class="avatar-fallback">{fallback}</span>}
    </span>
  )
}

export interface AvatarGroupSetup {
  max?: number
}

export interface AvatarGroupProps {
  class?: string
  children?: RemixNode
}

export function AvatarGroup(handle: Handle, setup: AvatarGroupSetup = {}) {
  return ({ class: className, children }: AvatarGroupProps) => (
    <div class={cls('avatar-group', className)}>
      {children}
    </div>
  )
}
