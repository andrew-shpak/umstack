import type { Snippet } from 'svelte'
import type { HTMLButtonAttributes } from 'svelte/elements'
import type { FloatingActionOptions } from '@umstack/core'

export interface FloatingActionProps
  extends
    FloatingActionOptions,
    Omit<HTMLButtonAttributes, 'children' | 'color' | 'disabled' | keyof FloatingActionOptions> {
  icon?: Snippet
  children?: Snippet
}

export { default as FloatingAction } from './FloatingAction.svelte'
export type { FloatingActionOptions, FloatingActionPlacement } from '@umstack/core'
