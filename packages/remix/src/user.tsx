import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/user'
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

export interface UserSetup {
  avatarColor?: SemanticColor
  avatarSize?: Size
  avatarRadius?: Radius
}

export interface UserProps {
  name: string
  description?: string
  avatarSrc?: string
  avatarName?: string
  class?: string
  children?: RemixNode
}

export function User(handle: Handle, setup: UserSetup = {}) {
  const { avatarColor, avatarSize = 'sm', avatarRadius } = setup

  return ({ name, description, avatarSrc, avatarName, class: className, children }: UserProps) => (
    <div class={cls('user', className)}>
      <span
        class="avatar"
        data-size={avatarSize}
        data-color={avatarColor}
        data-radius={avatarRadius}
      >
        {avatarSrc ? (
          <img class="avatar-img" src={avatarSrc} alt={name} data-loaded="true" />
        ) : (
          <span class="avatar-name">{getInitials(avatarName || name)}</span>
        )}
      </span>
      <div class="user-body">
        <span class="user-name">{name}</span>
        {description && <span class="user-description">{description}</span>}
      </div>
      {children}
    </div>
  )
}
