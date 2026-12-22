import { on } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SidebarNavGroupOptions, SidebarNavOptions } from '@umstack/core'
import '@umstack/core/css/sidebar-nav'

export interface SidebarNavProps extends SidebarNavOptions {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLElement>
}

export function SidebarNav(handle: Handle<SidebarNavProps>) {
  return () => {
    const props = handle.props
    return (
      <nav
        class={cls('sidebar-nav', props.class)}
        aria-label={props.label}
        mix={props.mix}
      >
        {props.children}
      </nav>
    )
  }
}

export interface SidebarNavGroupProps extends SidebarNavGroupOptions {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDetailsElement>
}

export function SidebarNavGroup(handle: Handle<SidebarNavGroupProps>) {
  let opened = Boolean(handle.props.defaultOpen)
  const handleToggle = on<HTMLDetailsElement, 'toggle'>('toggle', event => {
    opened = event.currentTarget.open
  })

  return () => {
    const props = handle.props
    const mix = props.mix
      ? (Array.isArray(props.mix) ? [...props.mix, handleToggle] : [props.mix, handleToggle])
      : handleToggle

    return (
      <details
        class={cls('sidebar-nav-group', props.class)}
        open={opened || undefined}
        mix={mix}
      >
        <summary class="sidebar-nav-title">{props.title}</summary>
        <div class="sidebar-nav-items">{props.children}</div>
      </details>
    )
  }
}
