import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/number-input'
import { cls } from '@umstack/core'
import type {
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  LabelPlacement,
} from '@umstack/core'
import { createUniqueId, splitProps, type JSX } from 'solid-js'

export interface NumberInputProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  name?: string
  value?: string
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
  hideStepper?: boolean
  fullWidth?: boolean
  class?: string
  startContent?: JSX.Element
  endContent?: JSX.Element
  onValueChange?: (value: string) => void
  ref?: HTMLDivElement | ((el: HTMLDivElement) => void)
}

function getStepPrecision(step: number): number {
  const [, decimal = ''] = String(step).split('.')
  return decimal.length
}

export function NumberInput(props: NumberInputProps) {
  const fieldId = createUniqueId()
  const [local, others] = splitProps(props, ['aria-label', 'aria-labelledby', 'aria-describedby',
    'variant', 'color', 'size', 'radius', 'labelPlacement',
    'name', 'value', 'min', 'max', 'step', 'placeholder',
    'label', 'description', 'errorMessage',
    'disabled', 'readOnly', 'required', 'hideStepper', 'fullWidth',
    'class', 'startContent', 'endContent', 'onValueChange', 'ref',
  ])

  let inputEl: HTMLInputElement | undefined

  const variant = () => local.variant ?? 'flat'
  const color = () => local.color ?? 'default'
  const size = () => local.size ?? 'md'
  const labelPlacement = () => local.labelPlacement ?? 'outside'
  const step = () => local.step ?? 1
  const fullWidth = () => local.fullWidth ?? true
  const isInvalid = () => !!local.errorMessage

  function onInput(e: Event) {
    local.onValueChange?.((e.target as HTMLInputElement).value)
  }

  function handleStep(direction: 1 | -1) {
    if (!inputEl || inputEl.disabled || inputEl.readOnly) return

    const stepValue = step()
    const currentValue = parseFloat(inputEl.value) || local.min || 0
    const precision = getStepPrecision(stepValue)
    let nextValue = Number((currentValue + direction * stepValue).toFixed(precision))

    if (local.min !== undefined) nextValue = Math.max(nextValue, local.min)
    if (local.max !== undefined) nextValue = Math.min(nextValue, local.max)

    inputEl.value = String(nextValue)
    inputEl.focus()
    local.onValueChange?.(String(nextValue))
  }

  const stepperIcon = (direction: 'up' | 'down') => (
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

  const labelEl = () => local.label ? (
    <label for={fieldId} class="number-input-label">{local.label}</label>
  ) : null

  return (
    <div
      ref={local.ref}
      class={cls('number-input-wrapper', local.class)}
      data-variant={variant()}
      data-color={color()}
      data-size={size()}
      data-radius={local.radius}
      data-label-placement={labelPlacement()}
      data-disabled={local.disabled ? 'true' : undefined}
      data-required={local.required ? 'true' : undefined}
      data-invalid={isInvalid() ? 'true' : undefined}
      data-full-width={fullWidth() ? 'true' : undefined}
    >
      {labelPlacement() !== 'inside' && labelEl()}
      <div class="number-input-field-wrapper">
        {labelPlacement() === 'inside' && labelEl()}
        <div class="number-input-inner-wrapper">
          {local.startContent}
          <input
            id={fieldId}
            aria-label={local['aria-label']}
            aria-labelledby={local['aria-labelledby']}
            aria-describedby={mergeAriaIds(local['aria-describedby'], (local.errorMessage || local.description) ? `${fieldId}-helper` : undefined)}
            ref={inputEl}
            class="number-input"
            type="text"
            inputmode="decimal"
            name={local.name}
            value={local.value}
            placeholder={local.placeholder}
            disabled={local.disabled}
            readOnly={local.readOnly}
            required={local.required}
            autocomplete="off"
            aria-invalid={isInvalid() || undefined}
            min={local.min}
            max={local.max}
            step={step()}
            onInput={onInput}
          />
          {local.endContent}
          {!local.hideStepper && !local.readOnly && (
            <div class="number-input-stepper-wrapper">
              <button
                type="button"
                class="number-input-stepper"
                aria-label="Increase value"
                disabled={local.disabled}
                onClick={() => handleStep(1)}
              >
                {stepperIcon('up')}
              </button>
              <button
                type="button"
                class="number-input-stepper"
                aria-label="Decrease value"
                disabled={local.disabled}
                onClick={() => handleStep(-1)}
              >
                {stepperIcon('down')}
              </button>
            </div>
          )}
        </div>
      </div>
      {(local.errorMessage || local.description) && (
        <div class="input-helper" id={`${fieldId}-helper`}>
          {local.errorMessage ? (
            <p class="input-error">{local.errorMessage}</p>
          ) : local.description ? (
            <p class="input-description">{local.description}</p>
          ) : null}
        </div>
      )}
    </div>
  )
}
