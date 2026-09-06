import type { Radius, SemanticColor, Size } from '@umstack/core'

export interface CheckboxProps {
  modelValue?: boolean
  defaultChecked?: boolean
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
  name?: string
  value?: string
  indeterminate?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}
