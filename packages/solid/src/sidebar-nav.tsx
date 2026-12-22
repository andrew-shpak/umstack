import { omit, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { SidebarNavGroupOptions, SidebarNavOptions } from '@umstack/core'
import '@umstack/core/css/sidebar-nav'

export interface SidebarNavProps extends SidebarNavOptions, Omit<JSX.HTMLAttributes<HTMLElement>, 'children'> {
  children?: JSX.Element
}

export function SidebarNav(props: SidebarNavProps) {
  const rest = omit(props, 'label', 'aria-label', 'class', 'children')
  return (
    <nav
      {...rest}
      class={['sidebar-nav', props.class]}
      aria-label={props['aria-label'] ?? props.label}
    >
      {props.children}
    </nav>
  )
}

export interface SidebarNavGroupProps extends SidebarNavGroupOptions, Omit<JSX.DetailsHtmlAttributes<HTMLDetailsElement>, 'title' | 'children'> {
  children?: JSX.Element
}

export function SidebarNavGroup(props: SidebarNavGroupProps) {
  const rest = omit(props, 'title', 'defaultOpen', 'class', 'children')
  const initialOpen = untrack(() => Boolean(props.defaultOpen))
  return (
    <details
      {...rest}
      class={['sidebar-nav-group', props.class]}
      open={initialOpen || undefined}
    >
      <summary class="sidebar-nav-title">{props.title}</summary>
      <div class="sidebar-nav-items">{props.children}</div>
    </details>
  )
}
