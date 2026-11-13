import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type { InputVariant, LabelPlacement, Radius, SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/textarea'

export interface TextareaSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
}

export interface TextareaProps {
  name?: string
  value?: string
  defaultValue?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  rows?: number
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  minLength?: number
  maxLength?: number
  startContent?: RemixNode
  endContent?: RemixNode
  onValueChange?: (value: string) => void
  class?: string
}

export function Textarea(handle: Handle<TextareaProps & { setup?: TextareaSetup }>) {
  const setup = handle.props.setup ?? {}

  let {
    variant,
    color,
    size,
    radius,
    labelPlacement = 'inside',
    clearable = true,
  } = setup

  let textareaEl: HTMLTextAreaElement | undefined
  let controlledValue: string | undefined

  function syncControlledValue() {
    if (textareaEl && controlledValue !== undefined) textareaEl.value = controlledValue
  }

  function clear() {
    if (!textareaEl || textareaEl.disabled || textareaEl.readOnly) return
    textareaEl.value = ''
    textareaEl.focus()
    textareaEl.dispatchEvent(new Event('input', { bubbles: true }))
  }

  return () => {
    const {
    name,
    value,
    defaultValue,
    placeholder,
    label,
    description,
    errorMessage,
    rows,
    disabled,
    readOnly,
    required,
    minLength,
    maxLength,
    startContent,
    endContent,
    onValueChange,
    class: className,
  } = handle.props

    controlledValue = value
    handle.queueTask(syncControlledValue)
    let isInside = labelPlacement === 'inside'
    let labelEl = label ? <label for={`${handle.id}-input`} class="textarea-label">{label}</label> : null

    return (
      <div
        class={cls('textarea-wrapper', className)}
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
        <div class="textarea-field-wrapper">
          {isInside && labelEl}
          <div class="textarea-inner-wrapper">
            {startContent}
            <textarea
              class="textarea"
              id={`${handle.id}-input`}
              aria-describedby={description || errorMessage ? `${handle.id}-helper` : undefined}
              name={name}
              {...(value !== undefined ? { value } : {})}
              {...(defaultValue !== undefined ? { defaultValue } : {})}
              placeholder={placeholder ?? (clearable ? ' ' : undefined)}
              rows={rows}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              minLength={minLength}
              maxLength={maxLength}
              aria-invalid={errorMessage ? true : undefined}
              mix={[
                ref((node: HTMLTextAreaElement, signal: AbortSignal) => {
                  textareaEl = node
                  node.form?.addEventListener('reset', event => {
                    queueMicrotask(() => {
                      if (!signal.aborted && !event.defaultPrevented) syncControlledValue()
                    })
                  }, { signal })
                  signal.addEventListener('abort', () => {
                    textareaEl = undefined
                  }, { once: true })
                }),
                on('input', event => {
                  const textarea = event.currentTarget as HTMLTextAreaElement
                  if (textarea.disabled || textarea.readOnly) return
                  onValueChange?.(textarea.value)
                  syncControlledValue()
                }),
              ]}
            />
            {clearable && !disabled && !readOnly && (
              <button
                class="clear-button"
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
            {endContent}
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
