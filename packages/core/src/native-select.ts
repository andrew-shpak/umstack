import type { SelectOption } from './types.js'

export interface NativeSelectOptions {
  defaultValue?: string
  getDefaultValue?: () => string | undefined
  getValue: () => string | undefined
  getOptions: () => readonly SelectOption[]
  isDisabled: () => boolean
  onValueRequest?: (value: string) => void
  onSelectionChange: (value: string, label: string) => void
  onUpdate: () => void
}

/** Share value ownership and form reset behavior; the browser owns the picker. */
export class NativeSelectController {
  private internalValue: string
  private initialValue: string
  private initialized = false
  private element?: HTMLSelectElement
  private disconnect?: () => void

  constructor(private readonly options: NativeSelectOptions) {
    this.initialValue = options.defaultValue ?? ''
    this.internalValue = this.initialValue
  }

  get value(): string {
    return this.options.getValue() ?? this.internalValue
  }

  connect(element: HTMLSelectElement): () => void {
    this.disconnect?.()
    if (!this.initialized) {
      this.initialValue = this.options.getDefaultValue?.() ?? this.initialValue
      this.internalValue = this.initialValue
      this.initialized = true
    }
    this.element = element
    let active = true
    const change = () => this.select(element.value)
    const reset = (event: Event) => queueMicrotask(() => {
      if (!active || event.defaultPrevented) return
      this.options.onValueRequest?.(this.initialValue)
      this.internalValue = this.initialValue
      this.sync()
      this.options.onUpdate()
    })
    const form = element.form
    element.addEventListener('change', change)
    form?.addEventListener('reset', reset)
    this.sync()
    const disconnect = () => {
      active = false
      element.removeEventListener('change', change)
      form?.removeEventListener('reset', reset)
      if (this.element === element) this.element = undefined
    }
    this.disconnect = disconnect
    return disconnect
  }

  setValue(value: string): void {
    this.internalValue = value
    this.sync()
    this.options.onUpdate()
  }

  sync(): void {
    if (this.element) this.element.value = this.value
  }

  select(value: string): void {
    const option = this.options.getOptions().find(option => option.value === value)
    if (this.options.isDisabled() || (value !== '' && (!option || option.disabled))) {
      this.sync()
      return
    }
    this.options.onValueRequest?.(value)
    if (this.options.getValue() === undefined) this.internalValue = value
    // Consumers may submit the form synchronously from their callback.
    this.sync()
    this.options.onUpdate()
    this.options.onSelectionChange(value, option?.label ?? '')
    this.sync()
  }

  clear(): void {
    this.select('')
    this.element?.focus()
  }
}
