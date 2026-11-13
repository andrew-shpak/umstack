import type {
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
} from './types.js'

export interface SearchInputOptions {
  value?: string
  defaultValue?: string
  debounceMs?: number
  disabled?: boolean
  readOnly?: boolean
  onValueChange?: (value: string) => void
  onSearch?: (value: string) => void
  onClear?: () => void
}
export interface SearchInputConfiguration extends SearchInputOptions {
  id?: string
  name?: string
  form?: string
  label?: string
  ariaLabel?: string
  ariaLabelledby?: string
  placeholder?: string
  clearLabel?: string
  description?: string
  errorMessage?: string
  required?: boolean
  minLength?: number
  maxLength?: number
  autoComplete?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  disableAnimation?: boolean
}

/** Native search input binding shared by adapters; callbacks may synchronously replace props. */
export class SearchInputController {
  private draft: string
  private timer: ReturnType<typeof setTimeout> | undefined
  private pending: string | undefined
  private previous: SearchInputOptions
  private listeners = new AbortController()
  private formListeners: AbortController | undefined
  private form: HTMLFormElement | null = null
  private disposed = false
  private composing = false

  constructor(
    private input: HTMLInputElement,
    private options: () => SearchInputOptions,
    private changed: () => void,
  ) {
    this.previous = { ...options() }
    this.draft = options().defaultValue ?? ''
    const signal = this.listeners.signal
    input.addEventListener(
      'input',
      () => this.change(input.value, !this.composing),
      { signal },
    )
    input.addEventListener(
      'compositionstart',
      () => {
        this.composing = true
        this.cancel()
      },
      { signal },
    )
    input.addEventListener(
      'compositionend',
      () => {
        this.composing = false
        this.schedule(input.value)
      },
      { signal },
    )
    input.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Enter' && !event.isComposing && !this.composing)
          this.search(this.pending ?? input.value)
      },
      { signal },
    )
    this.sync()
  }
  get value() {
    return this.options().value ?? this.draft
  }
  sync() {
    if (this.disposed) return
    const next = this.options()
    if (
      (next.value !== this.previous.value && next.value !== this.pending) ||
      next.debounceMs !== this.previous.debounceMs ||
      next.disabled ||
      next.readOnly
    )
      this.cancel()
    this.previous = { ...next }
    this.input.defaultValue = next.defaultValue ?? ''
    if (this.input.value !== this.value) this.input.value = this.value
    if (this.form === this.input.form) return
    this.formListeners?.abort()
    this.form = this.input.form
    this.formListeners = new AbortController()
    this.form?.addEventListener(
      'reset',
      (event) =>
        queueMicrotask(() => {
          if (this.disposed || event.defaultPrevented) return
          this.cancel()
          this.draft = this.options().defaultValue ?? ''
          this.sync()
          this.changed()
        }),
      { signal: this.formListeners.signal },
    )
  }
  clear() {
    if (!this.value || this.blocked) return
    this.input.focus()
    this.change('')
    this.options().onClear?.()
  }
  private get blocked() {
    return this.disposed || this.options().disabled || this.options().readOnly
  }
  private change(value: string, schedule = true) {
    if (this.blocked) {
      this.sync()
      return
    }
    if (this.options().value === undefined) this.draft = value
    this.options().onValueChange?.(value)
    if (this.blocked) {
      this.sync()
      return
    }
    this.input.value = this.value
    this.changed()
    if (schedule) this.schedule(value)
  }
  private schedule(value: string) {
    this.cancel()
    if (this.blocked) return
    const delay = this.options().debounceMs ?? 300
    if (!Number.isFinite(delay) || delay <= 0) {
      this.search(value)
      return
    }
    this.pending = value
    this.timer = setTimeout(() => this.search(value), delay)
  }
  private search(value: string) {
    this.cancel()
    if (!this.blocked) this.options().onSearch?.(value)
  }
  cancel() {
    clearTimeout(this.timer)
    this.timer = undefined
    this.pending = undefined
  }
  dispose() {
    this.disposed = true
    this.cancel()
    this.listeners.abort()
    this.formListeners?.abort()
  }
}
