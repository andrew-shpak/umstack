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
import { useId, useRef, useCallback, type ReactNode, type Ref, type ChangeEvent } from 'react'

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
  defaultValue?: string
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
  className?: string
  ref?: Ref<HTMLDivElement>
  onChange?: (e: ChangeEvent<HTMLTextAreaElement>) => void
  onValueChange?: (value: string) => void
  onClear?: () => void
  startContent?: ReactNode
  endContent?: ReactNode
}

export function Textarea({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  variant = 'flat',
  color = 'default',
  size = 'md',
  radius,
  name,
  value,
  defaultValue,
  placeholder = ' ',
  label,
  labelPlacement = 'inside',
  description,
  errorMessage,
  rows,
  disabled = false,
  readOnly = false,
  required = false,
  clearable = true,
  minLength,
  maxLength,
  className,
  ref,
  onChange,
  onValueChange,
  onClear,
  startContent,
  endContent,
}: TextareaProps) {
  const fieldId = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const isInvalid = !!errorMessage

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(e)
      onValueChange?.(e.target.value)
    },
    [onChange, onValueChange],
  )

  const handleClear = useCallback(() => {
    const textarea = textareaRef.current
    if (!textarea || textarea.disabled || textarea.readOnly) return
    // The native setter lets React's change tracking see the cleared value, so the
    // dispatched input event reaches onChange/onValueChange exactly once.
    const nativeSetter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      'value',
    )?.set
    nativeSetter?.call(textarea, '')
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
    textarea.focus()
    onClear?.()
  }, [onClear])

  const wrapperDataAttrs: Record<string, string | undefined> = {
    'data-variant': variant,
    'data-color': color,
    'data-size': size,
    'data-label-placement': labelPlacement,
  }

  if (radius) wrapperDataAttrs['data-radius'] = radius
  if (disabled) wrapperDataAttrs['data-disabled'] = 'true'
  if (required) wrapperDataAttrs['data-required'] = 'true'
  if (isInvalid) wrapperDataAttrs['data-invalid'] = 'true'

  const labelEl = label ? (
    <label htmlFor={fieldId} className="textarea-label">{label}</label>
  ) : null

  const outsideLabel = labelPlacement !== 'inside' ? labelEl : null
  const insideLabel = labelPlacement === 'inside' ? labelEl : null

  const clearButton = clearable && !disabled && !readOnly ? (
    <button
      type="button"
      className="clear-button"
      aria-label="Clear textarea"
      tabIndex={-1}
      onClick={handleClear}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d={xIcon} />
      </svg>
    </button>
  ) : null

  const helperText = (errorMessage || description) ? (
    <div className="input-helper" id={`${fieldId}-helper`}>
      {errorMessage ? (
        <p className="input-error">{errorMessage}</p>
      ) : description ? (
        <p className="input-description">{description}</p>
      ) : null}
    </div>
  ) : null

  return (
    <div
      ref={ref}
      className={cls('textarea-wrapper', className)}
      {...wrapperDataAttrs}
    >
      {outsideLabel}
      <div className="textarea-field-wrapper">
        {insideLabel}
        <div className="textarea-inner-wrapper">
          {startContent}
          <textarea
            id={fieldId}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={mergeAriaIds(ariaDescribedby, (errorMessage || description) ? `${fieldId}-helper` : undefined)}
            ref={textareaRef}
            className="textarea"
            name={name}
            value={value}
            defaultValue={defaultValue}
            placeholder={placeholder}
            rows={rows}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            minLength={minLength}
            maxLength={maxLength}
            aria-invalid={isInvalid || undefined}
            aria-required={required || undefined}
            onChange={handleChange}
          />
          {clearButton}
          {endContent}
        </div>
      </div>
      {helperText}
    </div>
  )
}
