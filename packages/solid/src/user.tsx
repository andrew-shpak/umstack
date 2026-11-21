import '@umstack/core/css/user'
import { cls } from '@umstack/core'
import { Avatar, type AvatarProps } from './avatar.js'
import { omit, type ParentProps } from 'solid-js'

export interface UserProps extends ParentProps {
  name: string
  description?: string
  avatarProps?: Partial<AvatarProps>
  class?: string
}

export function User(props: UserProps) {
  const others = omit(props,
    'name', 'description', 'avatarProps', 'class', 'children'
  )

  return (
    <div class={cls('user', props.class)} {...others}>
      <Avatar
        size="sm"
        name={props.name}
        {...props.avatarProps}
      />
      <div class="user-body">
        <span class="user-name">{props.name}</span>
        {props.description && (
          <span class="user-description">{props.description}</span>
        )}
      </div>
      {props.children}
    </div>
  )
}
