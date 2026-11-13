import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/textarea'
import { cls, xIcon } from '@umstack/core'
import type {
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  LabelPlacement,
} from '@umstack/core'
import { createUniqueId, splitProps, createSignal, type JSX } from 'solid-js'

export interface TextareaProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  name?: string
  value?: string
  placeholder?: string
  label?: string
  labelPlacement?: LabelPlacement
  description?: string
  errorMessage?: string
  rows?: number
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  clearable?: boolean
  minLength?: number
  maxLength?: number
  class?: string
  ref?: HTMLTextAreaElement | ((el: HTMLTextAreaElement) => void)
  onValueChange?: (value: string) => void
  onClear?: () => void
  startContent?: JSX.Element
  endContent?: JSX.Element
}

export function Textarea(props: TextareaProps) {
  const fieldId = createUniqueId()
  const [local, others] = splitProps(props, ['aria-label', 'aria-labelledby', 'aria-describedby',
    'variant', 'color', 'size', 'radius', 'name', 'value',
    'placeholder', 'label', 'labelPlacement', 'description',
    'errorMessage', 'rows', 'disabled', 'readOnly', 'required',
    'clearable', 'minLength', 'maxLength', 'class', 'ref',
    'onValueChange', 'onClear', 'startContent', 'endContent',
  ])

  const [internalValue, setInternalValue] = createSignal(local.value ?? '')
  const currentValue = () => (local.value !== undefined ? local.value : internalValue())
  const isInvalid = () => !!local.errorMessage
  const placement = () => local.labelPlacement ?? 'inside'

  const wrapperAttrs = () => {
    const attrs: Record<string, string | undefined> = {}
    if (local.variant) attrs['data-variant'] = local.variant
    if (local.color) attrs['data-color'] = local.color
    if (local.size) attrs['data-size'] = local.size
    if (local.radius) attrs['data-radius'] = local.radius
    if (local.disabled) attrs['data-disabled'] = 'true'
    if (local.required) attrs['data-required'] = 'true'
    if (isInvalid()) attrs['data-invalid'] = 'true'
    attrs['data-label-placement'] = placement()
    return attrs
  }

  const handleInput: JSX.EventHandlerUnion<HTMLTextAreaElement, InputEvent> = (e) => {
    const val = e.currentTarget.value
    setInternalValue(val)
    local.onValueChange?.(val)
  }

  const handleClear = () => {
    setInternalValue('')
    local.onValueChange?.('')
    local.onClear?.()
  }

  const labelEl = () =>
    local.label ? <label for={fieldId} class="textarea-label">{local.label}</label> : null

  const helperEl = () => {
    if (local.errorMessage) {
      return (
        <div class="input-helper" id={`${fieldId}-helper`}>
          <p class="input-error">{local.errorMessage}</p>
        </div>
      )
    }
    if (local.description) {
      return (
        <div class="input-helper" id={`${fieldId}-helper`}>
          <p class="input-description">{local.description}</p>
        </div>
      )
    }
    return null
  }

  const clearButton = () =>
    local.clearable !== false ? (
      <button type="button" class="clear-button" onClick={handleClear} aria-label="Clear textarea">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d={xIcon} />
        </svg>
      </button>
    ) : null

  const textareaEl = () => (
    <textarea
      id={fieldId}
      aria-label={local['aria-label']}
      aria-labelledby={local['aria-labelledby']}
      aria-describedby={mergeAriaIds(local['aria-describedby'], (local.errorMessage || local.description) ? `${fieldId}-helper` : undefined)}
      ref={local.ref}
      class="textarea"
      name={local.name}
      value={currentValue()}
      placeholder={local.placeholder ?? ' '}
      rows={local.rows}
      disabled={local.disabled}
      readonly={local.readOnly}
      required={local.required}
      minlength={local.minLength}
      maxlength={local.maxLength}
      aria-invalid={isInvalid() || undefined}
      onInput={handleInput}
    />
  )

  return (
    <div class={cls('textarea-wrapper', local.class)} {...wrapperAttrs()} {...others}>
      {placement() !== 'inside' && labelEl()}
      <div class="textarea-field-wrapper">
        {placement() === 'inside' && labelEl()}
        <div class="textarea-inner-wrapper">
          {local.startContent}
          {textareaEl()}
          {clearButton()}
          {local.endContent}
        </div>
      </div>
      {helperEl()}
    </div>
  )
}
