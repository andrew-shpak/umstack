import type { Snippet } from 'svelte'
import type { HTMLAttributes } from 'svelte/elements'
import type { AspectRatioOptions, ContainerOptions, GridOptions, StackOptions } from '@umstack/core'

export interface StackProps
  extends StackOptions, Omit<HTMLAttributes<HTMLDivElement>, 'children' | keyof StackOptions> {
  children?: Snippet
}

export interface GridProps
  extends GridOptions, Omit<HTMLAttributes<HTMLDivElement>, 'children' | keyof GridOptions> {
  children?: Snippet
}

export interface ContainerProps
  extends ContainerOptions, Omit<HTMLAttributes<HTMLDivElement>, 'children' | keyof ContainerOptions> {
  children?: Snippet
}

export interface AspectRatioProps
  extends AspectRatioOptions, Omit<HTMLAttributes<HTMLDivElement>, 'children' | keyof AspectRatioOptions> {
  children?: Snippet
}

export { default as Stack } from './Stack.svelte'
export { default as Grid } from './Grid.svelte'
export { default as Container } from './Container.svelte'
export { default as AspectRatio } from './AspectRatio.svelte'
export type {
  AspectRatioOptions,
  ContainerOptions,
  ContainerSize,
  GridOptions,
  LayoutAlign,
  LayoutJustify,
  StackOptions,
} from '@umstack/core'
