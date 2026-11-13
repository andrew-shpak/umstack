import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { Avatar } from './avatar.js'
import type { AvatarProps } from './avatar.js'
import '@umstack/core/css/user'

export interface UserSetup {
  avatarColor?: SemanticColor
  avatarSize?: Size
  avatarRadius?: Radius
}

export interface UserProps {
  name: RemixNode
  description?: RemixNode
  avatarSrc?: string
  avatarName?: string
  avatarAlt?: string
  avatarProps?: AvatarProps
  avatar?: RemixNode
  focusable?: boolean
  disabled?: boolean
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function User(handle: Handle<UserProps & { setup?: UserSetup }>) {
  const setup = handle.props.setup ?? {}

  const { avatarColor, avatarSize = 'sm', avatarRadius } = setup
  return () => {
    const props = handle.props
    return (
    <div class={cls('user', props.class)} tabIndex={props.focusable && !props.disabled ? 0 : undefined} aria-disabled={props.disabled ? 'true' : undefined} mix={props.mix}>
      {props.avatar ?? <Avatar setup={{ color: avatarColor, size: avatarSize, radius: avatarRadius }}
        src={props.avatarSrc} name={props.avatarName ?? (typeof props.name === 'string' ? props.name : '')} alt={props.avatarAlt}
        decorative={props.avatarAlt === undefined && props.avatarProps?.alt === undefined} disabled={props.disabled} {...props.avatarProps} />}
      <div class="user-body">
        <span class="user-name">{props.name}</span>
        {props.description != null && <span class="user-description">{props.description}</span>}
      </div>
      {props.children}
    </div>
  )
  }
}
