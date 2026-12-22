import type { Snippet } from 'svelte'
import type { HTMLAttributes } from 'svelte/elements'
import type { BannerOptions } from '@umstack/core'

export interface BannerProps
  extends BannerOptions, Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color' | keyof BannerOptions> {
  children?: Snippet
  actions?: Snippet
}

export { default as Banner } from './Banner.svelte'
export type { BannerOptions } from '@umstack/core'
