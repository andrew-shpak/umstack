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
import { createUniqueId, omit } from 'solid-js'
import type { JSX } from '@solidjs/web'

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
  const others = omit(props, 'aria-label', 'aria-labelledby', 'aria-describedby',
    'variant', 'color', 'size', 'radius', 'labelPlacement',
    'name', 'value', 'min', 'max', 'step', 'placeholder',
    'label', 'description', 'errorMessage',
    'disabled', 'readOnly', 'required', 'hideStepper', 'fullWidth',
    'class', 'startContent', 'endContent', 'onValueChange', 'ref'
  )

  let inputEl: HTMLInputElement | undefined

  const variant = () => props.variant ?? 'flat'
  const color = () => props.color ?? 'default'
  const size = () => props.size ?? 'md'
  const labelPlacement = () => props.labelPlacement ?? 'outside'
  const step = () => props.step ?? 1
  const fullWidth = () => props.fullWidth ?? true
  const isInvalid = () => !!props.errorMessage

  function onInput(e: Event) {
    props.onValueChange?.((e.target as HTMLInputElement).value)
  }

  function handleStep(direction: 1 | -1) {
    if (!inputEl || inputEl.disabled || inputEl.readOnly) return

    const stepValue = step()
    const currentValue = parseFloat(inputEl.value) || props.min || 0
    const precision = getStepPrecision(stepValue)
    let nextValue = Number((currentValue + direction * stepValue).toFixed(precision))

    if (props.min !== undefined) nextValue = Math.max(nextValue, props.min)
    if (props.max !== undefined) nextValue = Math.min(nextValue, props.max)

    inputEl.value = String(nextValue)
    inputEl.focus()
    props.onValueChange?.(String(nextValue))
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

  const labelEl = () => props.label ? (
    <label for={fieldId} class="number-input-label">{props.label}</label>
  ) : null

  return (
    <div
      ref={props.ref}
      class={cls('number-input-wrapper', props.class)}
      data-variant={variant()}
      data-color={color()}
      data-size={size()}
      data-radius={props.radius}
      data-label-placement={labelPlacement()}
      data-disabled={props.disabled ? 'true' : undefined}
      data-required={props.required ? 'true' : undefined}
      data-invalid={isInvalid() ? 'true' : undefined}
      data-full-width={fullWidth() ? 'true' : undefined}
    >
      {labelPlacement() !== 'inside' && labelEl()}
      <div class="number-input-field-wrapper">
        {labelPlacement() === 'inside' && labelEl()}
        <div class="number-input-inner-wrapper">
          {props.startContent}
          <input
            id={fieldId}
            aria-label={props['aria-label']}
            aria-labelledby={props['aria-labelledby']}
            aria-describedby={mergeAriaIds(props['aria-describedby'], (props.errorMessage || props.description) ? `${fieldId}-helper` : undefined)}
            ref={inputEl}
            class="number-input"
            type="text"
            inputmode="decimal"
            name={props.name}
            value={props.value}
            placeholder={props.placeholder}
            disabled={props.disabled}
            readonly={props.readOnly}
            required={props.required}
            autocomplete="off"
            aria-invalid={isInvalid() ? 'true' : undefined}
            min={props.min}
            max={props.max}
            step={step()}
            onInput={onInput}
          />
          {props.endContent}
          {!props.hideStepper && !props.readOnly && (
            <div class="number-input-stepper-wrapper">
              <button
                type="button"
                class="number-input-stepper"
                aria-label="Increase value"
                disabled={props.disabled}
                onClick={() => handleStep(1)}
              >
                {stepperIcon('up')}
              </button>
              <button
                type="button"
                class="number-input-stepper"
                aria-label="Decrease value"
                disabled={props.disabled}
                onClick={() => handleStep(-1)}
              >
                {stepperIcon('down')}
              </button>
            </div>
          )}
        </div>
      </div>
      {(props.errorMessage || props.description) && (
        <div class="input-helper" id={`${fieldId}-helper`}>
          {props.errorMessage ? (
            <p class="input-error">{props.errorMessage}</p>
          ) : props.description ? (
            <p class="input-description">{props.description}</p>
          ) : null}
        </div>
      )}
    </div>
  )
}
