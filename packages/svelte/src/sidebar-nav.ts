import type { Snippet } from 'svelte'
import type { HTMLAttributes, HTMLDetailsAttributes } from 'svelte/elements'
import type { SidebarNavGroupOptions, SidebarNavOptions } from '@umstack/core'

export interface SidebarNavProps
  extends SidebarNavOptions, Omit<HTMLAttributes<HTMLElement>, 'children' | keyof SidebarNavOptions> {
  children?: Snippet
}

export interface SidebarNavGroupProps
  extends
    SidebarNavGroupOptions,
    Omit<HTMLDetailsAttributes, 'children' | 'title' | keyof SidebarNavGroupOptions> {
  children?: Snippet
}

export { default as SidebarNav } from './SidebarNav.svelte'
export { default as SidebarNavGroup } from './SidebarNavGroup.svelte'
export type { SidebarNavGroupOptions, SidebarNavOptions } from '@umstack/core'
