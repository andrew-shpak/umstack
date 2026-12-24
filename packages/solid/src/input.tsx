import '@umstack/core/css/input'
import { cls, mergeAriaIds, xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'
import { createEffect, createSignal, createUniqueId, omit, onSettled, Show, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { observeFormReset } from './form-reset.js'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface InputProps {
  id?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  type?: string
  name?: string
  form?: string
  value?: string
  defaultValue?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  clearable?: boolean
  autocomplete?: string
  minlength?: number
  maxlength?: number
  min?: string | number
  max?: string | number
  step?: string | number
  pattern?: string
  class?: string
  ref?: (el: HTMLInputElement) => void
  onValueChange?: (value: string) => void
  onClear?: () => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const INPUT_LOCAL_KEYS = [
  'id', 'aria-label', 'aria-labelledby', 'aria-describedby',
  'class', 'ref', 'variant', 'color', 'size', 'radius',
  'labelPlacement', 'type', 'name', 'form', 'value', 'defaultValue', 'placeholder',
  'label', 'description', 'errorMessage', 'disabled', 'readonly',
  'required', 'clearable', 'autocomplete', 'minlength', 'maxlength',
  'min', 'max', 'step', 'pattern', 'onValueChange', 'onClear',
] as const

export function Input(props: InputProps) {
  const rest = omit(props, ...INPUT_LOCAL_KEYS)
  const generatedId = createUniqueId()
  const inputId = () => props.id ?? generatedId
  const helperId = () => `${inputId()}-helper`

  const initialValue = untrack(() => props.defaultValue ?? '')
  const [internalValue, setInternalValue] = createSignal(initialValue)
  const currentValue = () => (props.value !== undefined ? props.value : internalValue())
  const isInvalid = () => Boolean(props.errorMessage)
  const hasHelper = () => Boolean(props.errorMessage || props.description)
  const placement = () => props.labelPlacement ?? 'outside'
  const describedBy = () => mergeAriaIds(props['aria-describedby'], hasHelper() ? helperId() : undefined)
  const showClear = () => props.clearable !== false && !props.disabled && !props.readonly && currentValue().length > 0

  let inputEl: HTMLInputElement | undefined
  let composing = false
  let compositionDirty = false

  const sync = (accepted: string) => {
    if (!inputEl) return
    inputEl.defaultValue = initialValue
    if (!composing && inputEl.value !== accepted) {
      inputEl.value = accepted
    }
  }

  // Owners accept or reject an edit in the next flush. Restoring the field any earlier would
  // write the stale value back first and move the caret to the end of an accepted edit.
  const [syncRequest, setSyncRequest] = createSignal(0)
  const requestSync = () => setSyncRequest((count) => count + 1)

  createEffect(() => [currentValue(), syncRequest()] as const, ([accepted]) => sync(accepted))

  onSettled(() => {
    sync(currentValue())
    const form = inputEl?.form
    if (!form) return
    return observeFormReset(form, () => {
      composing = false
      compositionDirty = false
      setInternalValue(initialValue)
      sync(props.value ?? initialValue)
    })
  })

  const commit = (next: string) => {
    if (props.disabled || props.readonly) {
      sync(currentValue())
      return
    }
    if (props.value === undefined) setInternalValue(next)
    props.onValueChange?.(next)
    requestSync()
  }

  const handleInput: JSX.EventHandler<HTMLInputElement, InputEvent> = (e) => {
    if (props.disabled || props.readonly) {
      sync(currentValue())
      return
    }
    if (composing || e.isComposing) {
      compositionDirty = true
      return
    }
    commit(e.currentTarget.value)
  }

  const handleCompositionStart = () => {
    composing = true
    compositionDirty = false
  }

  const handleCompositionEnd: JSX.EventHandler<HTMLInputElement, CompositionEvent> = (e) => {
    composing = false
    const next = e.currentTarget.value
    if (compositionDirty || next !== currentValue()) {
      compositionDirty = false
      commit(next)
    }
  }

  const handleClear = () => {
    if (props.disabled || props.readonly || !currentValue()) return
    composing = false
    compositionDirty = false
    if (props.value === undefined) setInternalValue('')
    if (inputEl) {
      inputEl.value = ''
      inputEl.focus()
    }
    props.onClear?.()
    props.onValueChange?.('')
    requestSync()
  }

  return (
    <div
      {...rest}
      class={cls('input-wrapper', props.class)}
      data-variant={props.variant}
      data-color={props.color}
      data-size={props.size}
      data-radius={props.radius}
      data-label-placement={placement()}
      data-disabled={props.disabled ? 'true' : undefined}
      data-required={props.required ? 'true' : undefined}
      data-invalid={isInvalid() ? 'true' : undefined}
    >
      <Show when={props.label && placement() !== 'inside'}>
        <label for={inputId()} class="input-label">{props.label}</label>
      </Show>
      <div class="input-field-wrapper">
        <Show when={props.label && placement() === 'inside'}>
          <label for={inputId()} class="input-label">{props.label}</label>
        </Show>
        <div class="input-inner-wrapper">
          <input
            ref={(node: HTMLInputElement) => {
              inputEl = node
              untrack(() => props.ref?.(node))
            }}
            id={inputId()}
            class="input"
            type={props.type ?? 'text'}
            name={props.name}
            form={props.form}
            value={currentValue()}
            placeholder={props.placeholder ?? ' '}
            disabled={props.disabled}
            readonly={props.readonly}
            required={props.required}
            autocomplete={props.autocomplete}
            minlength={props.minlength}
            maxlength={props.maxlength}
            min={props.min != null ? String(props.min) : undefined}
            max={props.max != null ? String(props.max) : undefined}
            step={props.step != null ? String(props.step) : undefined}
            pattern={props.pattern}
            aria-label={props['aria-label']}
            aria-labelledby={props['aria-labelledby']}
            aria-describedby={describedBy()}
            aria-invalid={isInvalid() ? 'true' : undefined}
            onInput={handleInput}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
          />
          <Show when={showClear()}>
            <button
              type="button"
              class="input-clear-btn"
              aria-label="Clear input"
              tabindex={-1}
              onClick={handleClear}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d={xIcon} />
              </svg>
            </button>
          </Show>
        </div>
      </div>
      <Show when={hasHelper()}>
        <div class="input-helper" id={helperId()}>
          <Show
            when={props.errorMessage}
            fallback={<span class="input-description">{props.description}</span>}
          >
            <span class="input-error">{props.errorMessage}</span>
          </Show>
        </div>
      </Show>
    </div>
  )
}
