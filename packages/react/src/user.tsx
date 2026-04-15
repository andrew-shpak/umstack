import '@umstack/core/css/user'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { Avatar, type AvatarProps } from './avatar.js'
import type { ReactNode, Ref } from 'react'

export interface UserProps {
  name: string
  description?: string
  avatarProps?: Partial<AvatarProps>
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function User({
  name,
  description,
  avatarProps,
  className,
  children,
  ref,
}: UserProps) {
  return (
    <div ref={ref} className={cls('user', className)}>
      <Avatar
        size="sm"
        name={name}
        {...avatarProps}
      />
      <div className="user-body">
        <span className="user-name">{name}</span>
        {description && <span className="user-description">{description}</span>}
      </div>
      {children}
    </div>
  )
}
