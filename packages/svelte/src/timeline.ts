import type { Snippet } from 'svelte'
import type { HTMLLiAttributes, HTMLOlAttributes } from 'svelte/elements'
import type { TimelineItemOptions } from '@umstack/core'

export interface TimelineProps extends Omit<HTMLOlAttributes, 'children'> {
  label?: string
  children?: Snippet
}

export interface TimelineItemProps
  extends TimelineItemOptions, Omit<HTMLLiAttributes, 'children' | 'color' | 'title' | keyof TimelineItemOptions> {
  children?: Snippet
}

export { default as Timeline } from './Timeline.svelte'
export { default as TimelineItem } from './TimelineItem.svelte'
export type { TimelineItemOptions } from '@umstack/core'
