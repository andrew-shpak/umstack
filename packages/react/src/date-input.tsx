import {
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { cls, DateFieldState, dateSegmentKey, mergeAriaIds, parseDateValue, xIcon } from '@umstack/core'
import type {
  DateFieldOptions,
  DateSegmentType,
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
  ValidationBehavior,
} from '@umstack/core'
import { observeFormReset } from './form-reset.js'
import { mergeRefs } from './merge-refs.js'
import '@umstack/core/css/date-input'

export interface DateInputProps extends DateFieldOptions {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  fullWidth?: boolean
  name?: string
  label?: string
  'aria-label'?: string
  'aria-describedby'?: string
  description?: string
  errorMessage?: string
  placeholder?: string
  validationBehavior?: ValidationBehavior
  onValueChange?: (value: string) => void
  startContent?: ReactNode
  endContent?: ReactNode
  className?: string
  ref?: Ref<HTMLDivElement>
}

type PendingFocus =
  | { type: 'first' }
  | { type: 'move'; from: HTMLInputElement; direction: number }
  | { type: 'select-active' }

export function DateInput(props: DateInputProps) {
  const {
    variant,
    color,
    size,
    radius,
    labelPlacement = 'outside',
    clearable,
    fullWidth = true,
    name,
    label,
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedby,
    description: descriptionProp,
    errorMessage,
    placeholder,
    validationBehavior,
    onValueChange,
    startContent,
    endContent,
    className,
    ref,
    ...fieldOptions
  } = props

  const rawId = useId()
  const id = `um-di-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [state] = useState(() => new DateFieldState(fieldOptions))
  const [, setTick] = useState(0)
  const [showValidation, setShowValidation] = useState(false)
  const [editing, setEditing] = useState<{ type: string; text: string } | undefined>(undefined)
  const [formNoValidate, setFormNoValidate] = useState(false)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const proxyRef = useRef<HTMLInputElement | null>(null)
  const pendingFocusRef = useRef<PendingFocus | undefined>(undefined)

  state.sync(fieldOptions)
  const rerender = () => setTick(t => t + 1)

  const accessibleName = ariaLabel || label || 'Date'
  const behavior = validationBehavior ?? (formNoValidate ? 'aria' : 'native')
  const validation = errorMessage || state.validationMessage
  const error = errorMessage || (showValidation || behavior === 'aria' ? validation : '')
  const description = descriptionProp ?? (state.empty ? placeholder : undefined)
  const described = mergeAriaIds(
    ariaDescribedby,
    description ? `${id}-description` : undefined,
    error ? `${id}-error` : undefined,
  )
  const segments = state.segments
  const firstEditable = segments.find(segment => segment.editable)?.type

  const syncProxy = () => {
    const proxy = proxyRef.current
    if (!proxy) return
    proxy.value = state.serializedValue
    const nextValidation = errorMessage || state.validationMessage
    proxy.setCustomValidity(behavior === 'native' ? nextValidation : '')
  }

  useEffect(() => {
    syncProxy()
  })

  useEffect(() => {
    const pending = pendingFocusRef.current
    if (!pending) return
    pendingFocusRef.current = undefined
    const root = rootRef.current
    if (!root) return
    if (pending.type === 'first') {
      root.querySelector<HTMLInputElement>('[data-segment]')?.focus()
    } else if (pending.type === 'move') {
      const fields = [...root.querySelectorAll<HTMLInputElement>('[data-segment]')]
      fields[fields.indexOf(pending.from) + pending.direction]?.focus()
    } else if (pending.type === 'select-active') {
      const active = document.activeElement
      if (active instanceof HTMLInputElement && root.contains(active)) active.select()
    }
  })

  useEffect(() => {
    const root = rootRef.current
    const form = root?.closest('form')
    if (!form) return
    const updateForm = () => setFormNoValidate(form.noValidate)
    updateForm()
    const observer = new MutationObserver(updateForm)
    observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
    const disconnectReset = observeFormReset(form, () => {
      setEditing(undefined)
      state.reset()
      setShowValidation(false)
      rerender()
    })
    return () => {
      disconnectReset()
      observer.disconnect()
    }
  }, [state])

  const commit = (nextValue?: string) => {
    syncProxy()
    if (nextValue !== undefined) onValueChange?.(nextValue)
    rerender()
  }

  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.relatedTarget instanceof Node && rootRef.current?.contains(event.relatedTarget)) {
      return
    }
    queueMicrotask(() => {
      if (rootRef.current && !rootRef.current.contains(document.activeElement)) {
        setShowValidation(true)
      }
    })
  }

  const handleSegmentInput = (type: DateSegmentType, event: FormEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const text = input.value
    setShowValidation(true)
    const result = state.input(type, text)
    if (result.advance || (fieldOptions.value !== undefined && result.value !== undefined)) {
      setEditing(undefined)
    } else {
      setEditing({ type, text })
    }
    if (result.advance) {
      pendingFocusRef.current = { type: 'move', from: input, direction: 1 }
    }
    commit(result.value)
  }

  const handleSegmentKeyDown = (type: DateSegmentType, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    const result = dateSegmentKey(state, type, event.key, rtl)
    if (!result.handled) return
    event.preventDefault()
    setEditing(undefined)
    setShowValidation(true)
    if (result.move) {
      pendingFocusRef.current = { type: 'move', from: event.currentTarget, direction: result.move }
    } else {
      pendingFocusRef.current = { type: 'select-active' }
    }
    commit(result.value)
  }

  const handleSegmentPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData?.getData('text').trim()
    if (!pasted || !parseDateValue(pasted) || fieldOptions.disabled || fieldOptions.readOnly) return
    event.preventDefault()
    setEditing(undefined)
    commit(state.setValue(pasted))
  }

  const handleClear = () => {
    setEditing(undefined)
    setShowValidation(true)
    pendingFocusRef.current = { type: 'first' }
    commit(state.clear())
  }

  const labelEl = label ? (
    <label
      className="date-picker-label"
      id={`${id}-label`}
      htmlFor={firstEditable ? `${id}-${firstEditable}` : undefined}
    >
      {label}
    </label>
  ) : null

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      className={cls('date-input date-picker-wrapper', className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-radius={radius}
      data-label-placement={labelPlacement}
      data-full-width={fullWidth ? 'true' : undefined}
      data-has-value={!state.empty ? 'true' : undefined}
      data-disabled={fieldOptions.disabled ? 'true' : undefined}
      data-required={fieldOptions.required ? 'true' : undefined}
      data-invalid={error ? 'true' : undefined}
      onBlur={handleRootBlur}
    >
      {labelPlacement !== 'inside' && labelEl}
      <div className="date-picker-field-wrapper">
        {labelPlacement === 'inside' && labelEl}
        <div className="date-picker-field">
          <span className="date-input-start">{startContent}</span>
          <div className="date-input-segments" role="group" aria-label={accessibleName}>
            {segments.map((segment, index) =>
              segment.editable ? (
                <input
                  key={segment.type}
                  type="text"
                  id={`${id}-${segment.type}`}
                  className="date-input-segment"
                  data-segment={segment.type}
                  role="spinbutton"
                  inputMode={segment.type === 'dayPeriod' ? 'text' : 'numeric'}
                  autoComplete="off"
                  value={editing?.type === segment.type ? editing.text : segment.text}
                  placeholder={segment.placeholder}
                  size={Math.max(segment.placeholder?.length ?? 2, segment.text.length)}
                  maxLength={segment.type === 'dayPeriod' ? 16 : String(segment.max).length}
                  disabled={fieldOptions.disabled}
                  readOnly={fieldOptions.readOnly}
                  aria-label={`${accessibleName} ${segment.label}`}
                  aria-describedby={described}
                  aria-invalid={error ? 'true' : undefined}
                  aria-valuemin={segment.min}
                  aria-valuemax={segment.max}
                  aria-valuenow={segment.value}
                  aria-valuetext={segment.valueText || 'Empty'}
                  onFocus={event => event.currentTarget.select()}
                  onBlur={() => setEditing(undefined)}
                  onChange={() => {}}
                  onInput={event => handleSegmentInput(segment.type as DateSegmentType, event)}
                  onKeyDown={event => handleSegmentKeyDown(segment.type as DateSegmentType, event)}
                  onPaste={handleSegmentPaste}
                />
              ) : (
                <span key={`${segment.type}-${index}`} aria-hidden="true">
                  {segment.text}
                </span>
              ),
            )}
          </div>
          {clearable && !state.empty && (
            <button
              type="button"
              className="date-picker-clear-btn"
              aria-label="Clear date"
              disabled={fieldOptions.disabled || fieldOptions.readOnly}
              onClick={handleClear}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d={xIcon} />
              </svg>
            </button>
          )}
          <span className="date-input-end">{endContent}</span>
        </div>
      </div>
      <input
        ref={proxyRef}
        type="text"
        className="date-input-proxy"
        name={name}
        value={state.serializedValue}
        tabIndex={-1}
        aria-hidden="true"
        disabled={fieldOptions.disabled}
        readOnly={fieldOptions.readOnly}
        required={behavior === 'native' && fieldOptions.required}
        onChange={() => {}}
        onInvalid={event => {
          event.preventDefault()
          setShowValidation(true)
          pendingFocusRef.current = { type: 'first' }
          rerender()
        }}
      />
      {description && (
        <p id={`${id}-description`} className="date-picker-description">
          {description}
        </p>
      )}
      <p id={`${id}-error`} className="date-picker-error" aria-live="polite" hidden={!error}>
        {error}
      </p>
    </div>
  )
}
