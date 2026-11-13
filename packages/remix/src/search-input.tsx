import { on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type { InputVariant, LabelPlacement, Radius, SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/input'
import '@umstack/core/css/search-input'

export interface SearchInputSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  disableAnimation?: boolean
}

export interface SearchInputProps {
  id?: string
  name?: string
  form?: string
  value?: string
  defaultValue?: string
  debounceMs?: number
  placeholder?: string
  label?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  clearLabel?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  minLength?: number
  maxLength?: number
  autoComplete?: string
  onValueChange?: (value: string) => void
  onSearch?: (value: string) => void
  onClear?: () => void
  class?: string
}

/** Search field with immediate value changes and a cancellable debounced search. */
export function SearchInput(handle: Handle<SearchInputProps & { setup?: SearchInputSetup }>) {
  const setup = handle.props.setup ?? {}

  const {
    variant = 'bordered', color = 'default', size = 'md', radius,
    labelPlacement = 'outside', clearable = true, disableAnimation = false,
  } = setup
  let props: SearchInputProps = {}
  let initialized = false
  let draft = ''
  let input: HTMLInputElement | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let pending: string | undefined
  let resetForm: HTMLFormElement | null = null
  let resetController: AbortController | undefined
  let lifetime: AbortSignal | undefined

  function cancel() {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
    pending = undefined
  }

  function search(value: string) {
    cancel()
    if (!props.disabled && !props.readOnly && input) props.onSearch?.(value)
  }

  function schedule(value: string) {
    cancel()
    const delay = props.debounceMs ?? 300
    if (!Number.isFinite(delay) || delay <= 0) { search(value); return }
    pending = value
    timer = setTimeout(() => search(value), delay)
  }

  function change(value: string) {
    if (!input) return
    if (props.disabled || props.readOnly) { sync(); return }
    if (props.value === undefined) draft = value
    props.onValueChange?.(value)
    if (!input || lifetime?.aborted || props.disabled || props.readOnly) return
    if (props.value !== undefined) input.value = props.value
    handle.update()
    schedule(value)
  }

  function sync() {
    if (!input) return
    input.value = props.value ?? draft
    input.defaultValue = props.defaultValue ?? ''
    if (resetForm === input.form) return
    resetController?.abort()
    resetController = undefined
    resetForm = input.form
    if (!resetForm || lifetime?.aborted) return
    resetController = new AbortController()
    resetForm.addEventListener('reset', event => {
      queueMicrotask(() => {
        if (lifetime?.aborted || event.defaultPrevented || !input) return
        cancel()
        draft = props.defaultValue ?? ''
        sync()
        handle.update()
      })
    }, { signal: resetController.signal })
  }

  const bind = ref((node: HTMLInputElement, signal: AbortSignal) => {
    input = node
    lifetime = signal
    sync()
    signal.addEventListener('abort', () => {
      cancel()
      resetController?.abort()
      resetForm = null
      input = undefined
    }, { once: true })
  })

  return () => {
    const next = handle.props

    if (!initialized) { draft = next.defaultValue ?? ''; initialized = true }
    // A controlled owner accepting the pending query must retain its debounce.
    // Replacing that query externally still invalidates the queued search.
    if ((next.value !== props.value && next.value !== pending)
      || next.debounceMs !== props.debounceMs || next.disabled || next.readOnly) cancel()
    props = next
    handle.queueTask(sync)
    const value = props.value ?? draft
    const inputId = props.id ?? `${handle.id}-search`
    const helperId = `${inputId}-helper`
    const isInside = labelPlacement === 'inside'
    const label = props.label ? <label class="input-label" for={inputId}>{props.label}</label> : null
    const invalid = Boolean(props.errorMessage)
    const canClear = clearable && !props.disabled && !props.readOnly

    return (
      <div class={cls('input-wrapper', 'search-input-wrapper', props.class)}
        data-variant={variant} data-color={color} data-size={size} data-radius={radius}
        data-label-placement={labelPlacement} data-disabled={props.disabled ? 'true' : undefined}
        data-required={props.required ? 'true' : undefined} data-invalid={invalid ? 'true' : undefined}
        data-filled={value ? 'true' : undefined} data-disable-animation={disableAnimation ? 'true' : undefined}>
        {!isInside && label}
        <div class="input-field-wrapper">
          {isInside && label}
          <div class="input-inner-wrapper">
            <svg class="search-input-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" />
            </svg>
            <input class="input search-input" type="search" id={inputId} name={props.name} form={props.form}
              value={value} placeholder={props.placeholder ?? 'Search…'} autoComplete={props.autoComplete ?? 'off'}
              aria-label={props['aria-label'] ?? (props.label || props['aria-labelledby'] ? undefined : 'Search')}
              aria-labelledby={props['aria-labelledby']} aria-describedby={props.description || invalid ? helperId : undefined}
              aria-invalid={invalid ? true : undefined} disabled={props.disabled} readOnly={props.readOnly}
              required={props.required} minLength={props.minLength} maxLength={props.maxLength}
              mix={[bind, on('input', event => change((event.currentTarget as HTMLInputElement).value)),
                on('keydown', event => {
                  if (event.key === 'Enter' && !event.isComposing && !props.disabled && !props.readOnly) {
                    search(pending ?? input?.value ?? value)
                  }
                })]} />
            {canClear && (
              <button class="search-input-clear" type="button" aria-label={props.clearLabel ?? `Clear ${props.label ?? props['aria-label'] ?? 'search'}`}
                tabIndex={value ? 0 : -1} disabled={!value}
                mix={[on('click', () => {
                  if (!input || !value || props.disabled || props.readOnly) return
                  input.value = ''
                  input.focus()
                  change('')
                  props.onClear?.()
                })]}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
              </button>
            )}
          </div>
        </div>
        {(props.description || invalid) && <div class="input-helper" id={helperId}>
          {invalid ? <span class="input-error">{props.errorMessage}</span> : <span class="input-description">{props.description}</span>}
        </div>}
      </div>
    )
  }
}
