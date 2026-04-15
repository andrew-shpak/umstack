import '@umstack/core/css/user'
import { cls } from '@umstack/core'
import { Avatar, type AvatarProps } from './avatar.js'
import { splitProps, type ParentProps } from 'solid-js'

export interface UserProps extends ParentProps {
  name: string
  description?: string
  avatarProps?: Partial<AvatarProps>
  class?: string
}

export function User(props: UserProps) {
  const [local, others] = splitProps(props, [
    'name', 'description', 'avatarProps', 'class', 'children',
  ])

  return (
    <div class={cls('user', local.class)} {...others}>
      <Avatar
        size="sm"
        name={local.name}
        {...local.avatarProps}
      />
      <div class="user-body">
        <span class="user-name">{local.name}</span>
        {local.description && (
          <span class="user-description">{local.description}</span>
        )}
      </div>
      {local.children}
    </div>
  )
}
