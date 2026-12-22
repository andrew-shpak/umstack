import type { Snippet } from 'svelte'
import type { HTMLAttributes } from 'svelte/elements'
import type { KeyValueItemOptions, KeyValueOptions } from '@umstack/core'

export interface KeyValueProps
  extends KeyValueOptions, Omit<HTMLAttributes<HTMLDListElement>, 'children' | keyof KeyValueOptions> {
  children?: Snippet
}

export interface KeyValueItemProps
  extends KeyValueItemOptions, Omit<HTMLAttributes<HTMLDivElement>, 'children' | keyof KeyValueItemOptions> {
  children?: Snippet
}

export { default as KeyValue } from './KeyValue.svelte'
export { default as KeyValueItem } from './KeyValueItem.svelte'
export type { KeyValueItemOptions, KeyValueOptions } from '@umstack/core'
