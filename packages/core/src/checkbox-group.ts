import type { Orientation, Radius, SemanticColor, Size, ValidationBehavior, ValidationState } from './types.js'

export interface CheckboxGroupOptions {
  value?: readonly string[]
  defaultValue?: readonly string[]
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  validationBehavior?: ValidationBehavior
  validationState?: ValidationState
  errorMessage?: string
  validate?: (value: readonly string[]) => string | undefined | null
}

export interface CheckboxGroupConfiguration extends CheckboxGroupOptions {
  name?: string
  label?: string
  description?: string
  orientation?: Orientation
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
}

export interface CheckboxGroupSnapshot {
  value: readonly string[]
  defaultValue: readonly string[]
  invalid: boolean
  nativeError: string
  helper?: string
  helperId?: string
  options: CheckboxGroupConfiguration
}

/** Framework contexts expose reactive getters while native inputs register a synchronous update. */
export interface CheckboxGroupBinding {
  readonly snapshot: CheckboxGroupSnapshot
  select: (value: string, checked: boolean) => void
  reportInvalid: () => void
  register: (sync: () => void) => () => void
}

/** Selection and validation shared by adapters; native inputs own focus and form serialization. */
export class CheckboxGroupState {
  private options: CheckboxGroupOptions = {}
  private current: string[] = []
  private initial: string[] = []
  private initialized = false
  private submitted = false

  update(options: CheckboxGroupOptions) {
    if (!this.initialized) {
      this.initial = [...new Set(options.defaultValue ?? [])]
      this.current = [...this.initial]
      this.initialized = true
    }
    this.options = options
  }

  get value(): string[] { return [...new Set(this.options.value ?? this.current)] }
  get defaultValue(): string[] { return [...this.initial] }

  /** Programmatic assignment does not emit a user change or replace reset defaults. */
  setValue(value: readonly string[]) { this.current = [...new Set(value)] }

  select(value: string, checked: boolean): string[] | undefined {
    if (this.options.disabled || this.options.readOnly) return
    const selected = new Set(this.value)
    if (selected.has(value) === checked) return
    if (checked) selected.add(value)
    else selected.delete(value)
    const next = [...selected]
    if (this.options.value === undefined) this.current = next
    return next
  }

  reset() { this.current = [...this.initial]; this.submitted = false }
  reportInvalid() { this.submitted = true }

  get error(): string {
    if (this.options.disabled) return ''
    if (this.options.validationState === 'invalid') return this.options.errorMessage || 'Invalid selection.'
    const error = this.options.validate?.(this.value)
      || (this.options.required && this.value.length === 0 ? 'Select at least one option.' : '')
    return error ? this.options.errorMessage || error : ''
  }

  get invalid(): boolean {
    return Boolean(this.error && (this.submitted || this.options.validationBehavior === 'aria'
      || this.options.validationState === 'invalid'))
  }

  get nativeError(): string {
    return this.options.validationBehavior === 'aria' || this.options.readOnly ? '' : this.error
  }
}
