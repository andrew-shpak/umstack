import '@umstack/core/css/input'
import { cls, mergeAriaIds, xIcon } from '@umstack/core'
import type {
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  LabelPlacement,
  ValidationState,
} from '@umstack/core'
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { observeFormReset } from './form-reset.js'
import { mergeRefs } from './merge-refs.js'
import { setNativeValue } from './native-value.js'

const useIsomorphicLayoutEffect = typeof document !== 'undefined' ? useLayoutEffect : useEffect

type NativeInputAttributes = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'color' | 'value' | 'defaultValue' | 'children' | 'className'
>

export interface InputProps extends NativeInputAttributes {
  [key: `data-${string}`]: string | number | boolean | undefined
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  validationState?: ValidationState
  type?: string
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
  noClear?: boolean
  autocomplete?: string
  clearLabel?: string
  revealable?: boolean
  revealLabel?: string
  minLength?: number
  maxLength?: number
  min?: number | string
  max?: number | string
  step?: number | string
  pattern?: string
  startContent?: ReactNode
  endContent?: ReactNode
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement> | Ref<HTMLElement>
  inputRef?: Ref<HTMLInputElement>
  onValueChange?: (value: string) => void
  onClear?: () => void
}

interface PendingSelection {
  start: number | null
  end: number | null
  direction: HTMLInputElement['selectionDirection']
}

export function Input({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  'aria-invalid': ariaInvalid,
  id,
  variant,
  color,
  size,
  radius,
  labelPlacement = 'outside',
  validationState,
  type = 'text',
  name,
  value,
  defaultValue,
  placeholder,
  label,
  description,
  errorMessage,
  disabled = false,
  readOnly = false,
  required = false,
  noClear = false,
  autocomplete,
  autoComplete,
  clearLabel = 'Clear input',
  revealable = false,
  revealLabel = 'Show password',
  minLength,
  maxLength,
  min,
  max,
  step,
  pattern,
  startContent,
  endContent,
  className,
  children: _children,
  ref,
  inputRef,
  onChange,
  onValueChange,
  onClear,
  ...rest
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = `${inputId}-helper`
  const internalInputRef = useRef<HTMLInputElement>(null)
  const setInputRef = mergeRefs(internalInputRef, inputRef)

  const [revealed, setRevealed] = useState(false)
  const pendingSelectionRef = useRef<PendingSelection | null>(null)
  const controlledValueRef = useRef(value)
  controlledValueRef.current = value

  const resolvedValidationState = errorMessage ? 'invalid' : validationState
  const isInvalid = resolvedValidationState === 'invalid'
  const isClearable = !noClear
  const showClearButton = isClearable && !disabled && !readOnly
  const canReveal = type === 'password' && revealable && !disabled
  const resolvedType = canReveal && revealed ? 'text' : type
  const hasHelper = Boolean(errorMessage || description)

  useEffect(() => {
    const form = internalInputRef.current?.form
    if (!form) return
    return observeFormReset(form, () => {
      if (internalInputRef.current && controlledValueRef.current !== undefined) {
        internalInputRef.current.value = controlledValueRef.current
      }
    })
  }, [])

  useIsomorphicLayoutEffect(() => {
    const pending = pendingSelectionRef.current
    if (!pending) return
    pendingSelectionRef.current = null
    const input = internalInputRef.current
    if (!input || input.disabled) return
    input.focus()
    if (pending.start !== null && pending.end !== null) {
      input.setSelectionRange(pending.start, pending.end, pending.direction ?? undefined)
    }
  }, [revealed])

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      onChange?.(e)
      onValueChange?.(e.target.value)
    },
    [onChange, onValueChange],
  )

  const handleClear = useCallback(() => {
    const input = internalInputRef.current
    if (!input || input.disabled || input.readOnly) return
    setNativeValue(input, '')
    input.focus()
    onClear?.()
  }, [onClear])

  const handleToggleReveal = useCallback(() => {
    const input = internalInputRef.current
    if (input) {
      pendingSelectionRef.current = {
        start: input.selectionStart,
        end: input.selectionEnd,
        direction: input.selectionDirection,
      }
    }
    setRevealed((prev) => !prev)
  }, [])

  const labelEl = label ? (
    <label htmlFor={inputId} className="input-label">{label}</label>
  ) : null

  const isInside = labelPlacement === 'inside'

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      className={cls('input-wrapper', className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-radius={radius}
      data-label-placement={labelPlacement}
      data-validation-state={resolvedValidationState}
      data-disabled={disabled ? 'true' : undefined}
      data-required={required ? 'true' : undefined}
      data-invalid={isInvalid ? 'true' : undefined}
    >
      {!isInside && labelEl}
      <div className="input-field-wrapper">
        {isInside && labelEl}
        <div className="input-inner-wrapper">
          {startContent}
          <input
            {...rest}
            ref={setInputRef}
            id={inputId}
            className="input"
            type={resolvedType}
            name={name}
            value={value}
            defaultValue={defaultValue}
            placeholder={placeholder ?? (isClearable ? ' ' : undefined)}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            autoComplete={autoComplete ?? autocomplete}
            minLength={minLength}
            maxLength={maxLength}
            min={min}
            max={max}
            step={step}
            pattern={pattern}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={mergeAriaIds(ariaDescribedby, hasHelper ? helperId : undefined)}
            aria-invalid={ariaInvalid ?? (isInvalid || undefined)}
            onChange={handleChange}
          />
          {showClearButton && (
            <button
              type="button"
              className="input-clear-btn"
              aria-label={clearLabel}
              tabIndex={-1}
              onClick={handleClear}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={xIcon} />
              </svg>
            </button>
          )}
          {canReveal && (
            <button
              type="button"
              className="input-reveal-btn"
              aria-label={revealLabel}
              aria-pressed={revealed}
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleToggleReveal}
            >
              {revealed ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                  <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                  <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                  <path d="m2 2 20 20" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          )}
          {endContent}
        </div>
      </div>
      {hasHelper && (
        <div className="input-helper" id={helperId}>
          {errorMessage ? (
            <span className="input-error">{errorMessage}</span>
          ) : description ? (
            <span className="input-description">{description}</span>
          ) : null}
        </div>
      )}
    </div>
  )
}
