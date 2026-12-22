import type { HTMLAttributes } from 'svelte/elements'
import type { CalendarOptions, SemanticColor } from '@umstack/core'

export interface CalendarProps
  extends CalendarOptions, Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color' | keyof CalendarOptions> {
  label?: string
  color?: SemanticColor
  description?: string
  errorMessage?: string
  showMonthAndYearPickers?: boolean
  onValueChange?: (value: string) => void
  onFocusChange?: (value: string) => void
}

export { default as Calendar } from './Calendar.svelte'
export type { CalendarOptions, CalendarCell, CalendarMonth } from '@umstack/core'
