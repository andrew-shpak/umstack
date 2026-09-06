import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type {
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
  ValidationState,
} from '@umstack/core'
import '@umstack/core/css/input'

export interface InputSetup {
  type?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  autoComplete?: string
  clearable?: boolean
}

export interface InputProps {
  name?: string
  value?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  validationState?: ValidationState
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  minLength?: number
  maxLength?: number
  min?: number | string
  max?: number | string
  step?: number | string
  pattern?: string
  onValueChange?: (value: string) => void
  class?: string
}

export function Input(handle: Handle, setup: InputSetup = {}) {
  let {
    type = 'text',
    variant,
    color,
    size,
    radius,
    labelPlacement = 'inside',
    autoComplete = 'off',
    clearable = true,
  } = setup

  let inputEl: HTMLInputElement | undefined
  let currentOnValueChange: InputProps['onValueChange']

  function clear() {
    if (!inputEl) return
    inputEl.value = ''
    inputEl.focus()
    inputEl.dispatchEvent(new Event('input', { bubbles: true }))
  }

  return ({
    name,
    value,
    placeholder,
    label,
    description,
    errorMessage,
    validationState,
    disabled,
    readOnly,
    required,
    minLength,
    maxLength,
    min,
    max,
    step,
    pattern,
    onValueChange,
    class: className,
  }: InputProps) => {
    currentOnValueChange = onValueChange
    let isInside = labelPlacement === 'inside'
    let resolvedValidationState = errorMessage ? 'invalid' : validationState
    let isInvalid = resolvedValidationState === 'invalid'
    let labelEl = label ? <label for={`${handle.id}-input`} class="input-label">{label}</label> : null

    return (
      <div
        class={cls('input-wrapper', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        data-label-placement={labelPlacement}
        data-validation-state={resolvedValidationState}
        data-disabled={disabled ? 'true' : undefined}
        data-required={required ? 'true' : undefined}
        data-invalid={isInvalid ? 'true' : undefined}
      >
        {!isInside && labelEl}
        <div class="input-field-wrapper">
          {isInside && labelEl}
          <div class="input-inner-wrapper">
            <input
              class="input"
              id={`${handle.id}-input`}
              aria-describedby={description || errorMessage ? `${handle.id}-helper` : undefined}
              type={type as 'text'}
              name={name}
              value={value}
              placeholder={placeholder ?? (clearable ? ' ' : undefined)}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              minLength={minLength}
              maxLength={maxLength}
              min={min != null ? String(min) : undefined}
              max={max != null ? String(max) : undefined}
              step={step != null ? String(step) : undefined}
              pattern={pattern}
              autoComplete={autoComplete}
              aria-invalid={isInvalid ? true : undefined}
              mix={[
                ref((node: HTMLInputElement, signal: AbortSignal) => {
                  inputEl = node
                  node.addEventListener(
                    'input',
                    (e) => {
                      currentOnValueChange?.((e.target as HTMLInputElement).value)
                    },
                    { signal },
                  )
                  signal.addEventListener('abort', () => {
                    inputEl = undefined
                  })
                }),
              ]}
            />
            {clearable && !disabled && !readOnly && (
              <button
                class="input-clear-btn"
                type="button"
                aria-label="Clear"
                tabIndex={-1}
                mix={[on('click', clear)]}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d={xIcon} />
                </svg>
              </button>
            )}
          </div>
        </div>
        {(description || errorMessage) && (
          <div class="input-helper" id={`${handle.id}-helper`}>
            {errorMessage
              ? <span class="input-error">{errorMessage}</span>
              : <span class="input-description">{description}</span>}
          </div>
        )}
      </div>
    )
  }
}
