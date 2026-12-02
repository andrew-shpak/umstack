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
import { createUniqueId, omit, createSignal, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'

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
  const others = omit(props, 'aria-label', 'aria-labelledby', 'aria-describedby',
    'variant', 'color', 'size', 'radius', 'name', 'value',
    'placeholder', 'label', 'labelPlacement', 'description',
    'errorMessage', 'rows', 'disabled', 'readOnly', 'required',
    'clearable', 'minLength', 'maxLength', 'class', 'ref',
    'onValueChange', 'onClear', 'startContent', 'endContent'
  )

  const [internalValue, setInternalValue] = createSignal(untrack(() => props.value ?? ''))
  const currentValue = () => (props.value !== undefined ? props.value : internalValue())
  const isInvalid = () => !!props.errorMessage
  const placement = () => props.labelPlacement ?? 'inside'

  const wrapperAttrs = () => {
    const attrs: Record<string, string | undefined> = {}
    if (props.variant) attrs['data-variant'] = props.variant
    if (props.color) attrs['data-color'] = props.color
    if (props.size) attrs['data-size'] = props.size
    if (props.radius) attrs['data-radius'] = props.radius
    if (props.disabled) attrs['data-disabled'] = 'true'
    if (props.required) attrs['data-required'] = 'true'
    if (isInvalid()) attrs['data-invalid'] = 'true'
    attrs['data-label-placement'] = placement()
    return attrs
  }

  const handleInput: JSX.EventHandlerUnion<HTMLTextAreaElement, InputEvent> = (e) => {
    const val = e.currentTarget.value
    setInternalValue(val)
    props.onValueChange?.(val)
  }

  const handleClear = () => {
    if (props.disabled || props.readOnly) return
    setInternalValue('')
    props.onValueChange?.('')
    props.onClear?.()
  }

  const labelEl = () =>
    props.label ? <label for={fieldId} class="textarea-label">{props.label}</label> : null

  const helperEl = () => {
    if (props.errorMessage) {
      return (
        <div class="input-helper" id={`${fieldId}-helper`}>
          <p class="input-error">{props.errorMessage}</p>
        </div>
      )
    }
    if (props.description) {
      return (
        <div class="input-helper" id={`${fieldId}-helper`}>
          <p class="input-description">{props.description}</p>
        </div>
      )
    }
    return null
  }

  const clearButton = () =>
    props.clearable !== false && !props.disabled && !props.readOnly ? (
      <button type="button" class="clear-button" onClick={handleClear} aria-label="Clear textarea">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d={xIcon} />
        </svg>
      </button>
    ) : null

  const textareaEl = () => (
    <textarea
      id={fieldId}
      aria-label={props['aria-label']}
      aria-labelledby={props['aria-labelledby']}
      aria-describedby={mergeAriaIds(props['aria-describedby'], (props.errorMessage || props.description) ? `${fieldId}-helper` : undefined)}
      ref={props.ref}
      class="textarea"
      name={props.name}
      value={currentValue()}
      placeholder={props.placeholder ?? ' '}
      rows={props.rows}
      disabled={props.disabled}
      readonly={props.readOnly}
      required={props.required}
      minlength={props.minLength}
      maxlength={props.maxLength}
      aria-invalid={isInvalid() ? 'true' : undefined}
      onInput={handleInput}
    />
  )

  return (
    <div class={cls('textarea-wrapper', props.class)} {...wrapperAttrs()} {...others}>
      {placement() !== 'inside' && labelEl()}
      <div class="textarea-field-wrapper">
        {placement() === 'inside' && labelEl()}
        <div class="textarea-inner-wrapper">
          {props.startContent}
          {textareaEl()}
          {clearButton()}
          {props.endContent}
        </div>
      </div>
      {helperEl()}
    </div>
  )
}
