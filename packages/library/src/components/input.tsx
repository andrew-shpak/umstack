import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import type { InputVariant, LabelPlacement, Radius, SemanticColor, Size } from '../types'
import './input.css'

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
  defaultValue?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  minLength?: number
  maxLength?: number
  min?: number | string
  max?: number | string
  step?: number | string
  pattern?: string
  startContent?: RemixNode
  endContent?: RemixNode
  onValueChange?: (value: string) => void
  class?: string
}

function cls(...parts: (string | undefined | null | false)[]) {
  return parts.filter(Boolean).join(' ')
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
    defaultValue,
    placeholder,
    label,
    description,
    errorMessage,
    disabled,
    readOnly,
    required,
    minLength,
    maxLength,
    min,
    max,
    step,
    pattern,
    startContent,
    endContent,
    onValueChange,
    class: className,
  }: InputProps) => {
    currentOnValueChange = onValueChange
    let isInside = labelPlacement === 'inside'
    let labelEl = label ? <label class="input-label">{label}</label> : null
    let helperId = name ? `${name}-helper` : undefined

    return (
      <div
        class={cls('input-wrapper', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        data-label-placement={labelPlacement}
        data-disabled={disabled ? 'true' : undefined}
        data-required={required ? 'true' : undefined}
        data-invalid={errorMessage ? 'true' : undefined}
      >
        {!isInside && labelEl}
        <div class="input-main-wrapper">
          <div class="input-field-wrapper">
            {isInside && labelEl}
            <div class="input-inner-wrapper">
              {startContent}
              <input
                class="input"
                type={type as any}
                name={name}
                value={value}
                defaultValue={defaultValue}
                placeholder={placeholder ?? (clearable ? ' ' : undefined)}
                disabled={disabled}
                readOnly={readOnly}
                required={required}
                autoComplete={autoComplete}
                minLength={minLength}
                maxLength={maxLength}
                min={min}
                max={max}
                step={step}
                pattern={pattern}
                aria-invalid={errorMessage ? true : undefined}
                aria-describedby={helperId}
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
                    <line x1="18" x2="6" y1="6" y2="18" />
                    <line x1="6" x2="18" y1="6" y2="18" />
                  </svg>
                </button>
              )}
              {endContent}
            </div>
          </div>
          {(description || errorMessage) && (
            <div class="input-helper" id={helperId}>
              {errorMessage
                ? <span class="input-error">{errorMessage}</span>
                : <span class="input-description">{description}</span>}
            </div>
          )}
        </div>
      </div>
    )
  }
}
