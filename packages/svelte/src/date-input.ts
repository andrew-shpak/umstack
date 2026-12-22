import type { Snippet } from 'svelte'
import type { HTMLAttributes } from 'svelte/elements'
import type {
  DateFieldOptions,
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
  ValidationBehavior,
} from '@umstack/core'

export interface DateInputProps
  extends DateFieldOptions, Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color' | keyof DateFieldOptions> {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  fullWidth?: boolean
  name?: string
  label?: string
  description?: string
  errorMessage?: string
  placeholder?: string
  validationBehavior?: ValidationBehavior
  onValueChange?: (value: string) => void
  startContent?: Snippet
  endContent?: Snippet
}

export { default as DateInput } from './DateInput.svelte'
export type { DateFieldOptions, DateSegment, DateSegmentType, DateGranularity } from '@umstack/core'
