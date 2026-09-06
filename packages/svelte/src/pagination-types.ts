import type { Snippet } from 'svelte'
import type { HTMLAttributes } from 'svelte/elements'
import type { PaginationControl, PaginationOptions } from '@umstack/core'

export interface PaginationProps extends PaginationOptions, Omit<HTMLAttributes<HTMLElement>, 'children' | keyof PaginationOptions> {
  onPageChange?: (page: number) => void
  item?: Snippet<[PaginationControl]>
  summary?: Snippet<[{ page: number; total: number }]>
}
