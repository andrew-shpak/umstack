import { ref, on } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, stepNumberValue } from '@umstack/core'
import type {
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  LabelPlacement,
} from '@umstack/core'
import '@umstack/core/css/number-input'

export interface NumberInputSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  hideStepper?: boolean
  fullWidth?: boolean
  incrementAriaLabel?: string
  decrementAriaLabel?: string
}

export interface NumberInputProps {
  name?: string
  value?: string
  defaultValue?: string
  min?: number
  max?: number
  step?: number
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  startContent?: RemixNode
  endContent?: RemixNode
  onValueChange?: (value: string) => void
  class?: string
}

function renderStepperIcon(direction: 'up' | 'down') {
  return (
    <svg
      class="number-input-stepper-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.25"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d={direction === 'up' ? 'M6 14l6-6 6 6' : 'M6 10l6 6 6-6'} />
    </svg>
  )
}

export function NumberInput(handle: Handle<NumberInputProps & { setup?: NumberInputSetup }>) {
  const setup = handle.props.setup ?? {}

  let {
    variant = 'flat',
    color = 'default',
    size = 'md',
    radius,
    labelPlacement = 'outside',
    hideStepper = false,
    fullWidth = true,
    incrementAriaLabel = 'Increase value',
    decrementAriaLabel = 'Decrease value',
  } = setup

  let inputEl: HTMLInputElement | undefined
  let controlledValue: string | undefined

  function syncControlledValue() {
    if (inputEl && controlledValue !== undefined) inputEl.value = controlledValue
  }

  function dispatchUpdateEvents() {
    if (!inputEl) return
    inputEl.dispatchEvent(new Event('input', { bubbles: true }))
    inputEl.dispatchEvent(new Event('change', { bubbles: true }))
  }

  function stepInput(direction: 1 | -1) {
    if (!inputEl || inputEl.disabled || inputEl.readOnly) return

    const attribute = (name: string) => {
      const value = inputEl!.getAttribute(name)
      return value ? Number(value) : undefined
    }
    inputEl.value = stepNumberValue(inputEl.value, direction, { step: attribute('step'), min: attribute('min'), max: attribute('max') })
    inputEl.focus()
    dispatchUpdateEvents()
  }

  return () => {
    const {
    name,
    value,
    defaultValue,
    min,
    max,
    step = 1,
    placeholder,
    label,
    description,
    errorMessage,
    disabled,
    readOnly,
    required,
    startContent,
    endContent,
    onValueChange,
    class: className,
  } = handle.props

    controlledValue = value
    handle.queueTask(syncControlledValue)
    const isInvalid = !!errorMessage
    const resolvedLabelPlacement = label ? labelPlacement : 'outside'
    const isInside = resolvedLabelPlacement === 'inside'

    const labelEl = label ? (
      <label for={`${handle.id}-input`} class="number-input-label">{label}</label>
    ) : null

    return (
      <div
        class={cls('number-input-wrapper', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        data-label-placement={resolvedLabelPlacement}
        data-disabled={disabled ? 'true' : undefined}
        data-required={required ? 'true' : undefined}
        data-invalid={isInvalid ? 'true' : undefined}
        data-full-width={fullWidth ? 'true' : undefined}
      >
        {!isInside && labelEl}
        <div class="number-input-field-wrapper">
          {isInside && labelEl}
          <div class="number-input-inner-wrapper">
            {startContent}
            <input
              class="number-input"
              id={`${handle.id}-input`}
              aria-describedby={description || errorMessage ? `${handle.id}-helper` : undefined}
              type="number"
              inputMode="decimal"
              name={name}
              {...(value !== undefined ? { value } : {})}
              {...(defaultValue !== undefined ? { defaultValue } : {})}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              autoComplete="off"
              aria-invalid={isInvalid ? true : undefined}
              min={min}
              max={max}
              step={step}
              mix={[
                ref((node: HTMLInputElement, signal: AbortSignal) => {
                  inputEl = node
                  node.form?.addEventListener('reset', event => {
                    queueMicrotask(() => {
                      if (!signal.aborted && !event.defaultPrevented) syncControlledValue()
                    })
                  }, { signal })
                  signal.addEventListener('abort', () => {
                    inputEl = undefined
                  }, { once: true })
                }),
                on('input', event => {
                  const input = event.currentTarget as HTMLInputElement
                  if (input.disabled || input.readOnly) return
                  onValueChange?.(input.value)
                  syncControlledValue()
                }),
              ]}
            />
            {endContent}
            {!hideStepper && !readOnly && (
              <div class="number-input-stepper-wrapper">
                <button
                  type="button"
                  class="number-input-stepper"
                  aria-label={incrementAriaLabel}
                  disabled={disabled}
                  mix={[on('click', () => stepInput(1))]}
                >
                  {renderStepperIcon('up')}
                </button>
                <button
                  type="button"
                  class="number-input-stepper"
                  aria-label={decrementAriaLabel}
                  disabled={disabled}
                  mix={[on('click', () => stepInput(-1))]}
                >
                  {renderStepperIcon('down')}
                </button>
              </div>
            )}
          </div>
        </div>
        {(errorMessage || description) && (
          <div class="input-helper" id={`${handle.id}-helper`}>
            {errorMessage ? (
              <p class="input-error">{errorMessage}</p>
            ) : description ? (
              <p class="input-description">{description}</p>
            ) : null}
          </div>
        )}
      </div>
    )
  }
}
