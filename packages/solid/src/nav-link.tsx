import {
  createUniqueId,
  createSignal,
  createEffect,
  onMount,
  onCleanup,
} from 'solid-js'
import type { JSX } from 'solid-js'
import { cls } from '@umstack/core'
import type { NavLinkOptions } from '@umstack/core'
import '@umstack/core/css/nav-link'
export interface NavLinkProps extends NavLinkOptions {
  icon?: JSX.Element
  startContent?: JSX.Element
  endContent?: JSX.Element
  children?: JSX.Element
  class?: string
  onClick?: (event: MouseEvent) => void
}

export function NavLink(p: NavLinkProps) {
  return (
    <a
      class={cls('nav-link', p.class)}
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
        <span class="nav-link-icon" aria-hidden="true">
          {p.icon}
        </span>
      )}
      {p.startContent != null && (
        <span class="nav-link-start">{p.startContent}</span>
      )}
      <span class="nav-link-label">{p.children}</span>
      {p.endContent != null && <span class="nav-link-end">{p.endContent}</span>}
    </a>
  )
}
