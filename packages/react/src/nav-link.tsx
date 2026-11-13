import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cls } from '@umstack/core'
import type { NavLinkOptions } from '@umstack/core'
import '@umstack/core/css/nav-link'
export interface NavLinkProps extends NavLinkOptions {
  icon?: ReactNode
  startContent?: ReactNode
  endContent?: ReactNode
  children?: ReactNode
  className?: string
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void
}

export function NavLink(p: NavLinkProps) {
  return (
    <a
      className={cls('nav-link', p.className)}
      href={p.disabled ? undefined : p.href}
      title={p.title}
      aria-label={p.ariaLabel}
      aria-current={p.active ? 'page' : undefined}
      aria-disabled={p.disabled || undefined}
      tabIndex={p.disabled ? -1 : undefined}
      data-active={p.active ? 'true' : undefined}
      data-disabled={p.disabled ? 'true' : undefined}
      data-size={p.size}
      data-disable-animation={p.disableAnimation ? '' : undefined}
      onClick={(event) => {
        if (p.disabled) {
          event.preventDefault()
          event.stopPropagation()
        } else p.onClick?.(event)
      }}
      onAuxClick={(event) => {
        if (p.disabled) event.preventDefault()
      }}
      onKeyDown={(event) => {
        if (p.disabled && (event.key === 'Enter' || event.key === ' '))
          event.preventDefault()
      }}
    >
      {p.icon != null && (
        <span className="nav-link-icon" aria-hidden="true">
          {p.icon}
        </span>
      )}
      {p.startContent != null && (
        <span className="nav-link-start">{p.startContent}</span>
      )}
      <span className="nav-link-label">{p.children}</span>
      {p.endContent != null && (
        <span className="nav-link-end">{p.endContent}</span>
      )}
    </a>
  )
}
