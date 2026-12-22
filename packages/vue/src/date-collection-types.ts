import type {
  AutocompleteOptions,
  CalendarOptions,
  DateFieldOptions,
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
  ValidationBehavior,
} from '@umstack/core'

export interface CalendarProps extends CalendarOptions {
  label?: string
  color?: SemanticColor
  description?: string
  errorMessage?: string
  showMonthAndYearPickers?: boolean
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
}

export interface DateInputProps extends DateFieldOptions {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  fullWidth?: boolean
  name?: string
  label?: string
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
  description?: string
  errorMessage?: string
  placeholder?: string
  validationBehavior?: ValidationBehavior
}

export interface MultiAutocompleteProps extends Omit<
  AutocompleteOptions,
  'selectionMode' | 'selectedKeys' | 'defaultSelectedKeys' | 'onSelectionChange' | 'onInputChange' | 'onOpenChange'
> {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  value?: readonly string[]
  defaultValue?: readonly string[]
  placeholder?: string
  description?: string
  emptyContent?: string
  loadingContent?: string
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
}
