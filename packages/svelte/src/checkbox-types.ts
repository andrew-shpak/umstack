import type { Snippet } from 'svelte'
import type { HTMLLabelAttributes } from 'svelte/elements'
import type { Radius, SemanticColor, Size } from '@umstack/core'

export interface CheckboxProps extends Omit<HTMLLabelAttributes, 'children' | 'color'> {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  children?: Snippet
  icon?: Snippet
  onValueChange?: (checked: boolean) => void
}
