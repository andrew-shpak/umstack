import '@umstack/core/css/checkbox'
import { cls, mergeAriaIds } from '@umstack/core'
import type { CheckboxGroupSnapshot, Radius, SemanticColor, Size } from '@umstack/core'
import {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { CheckboxGroupContext } from './checkbox-group-context.js'
import { observeFormReset } from './form-reset.js'

export interface CheckboxProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  className?: string
  ref?: Ref<HTMLLabelElement>
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void
  onClick?: (e: MouseEvent<HTMLInputElement>) => void
  onInvalid?: (e: FormEvent<HTMLInputElement>) => void
  onValueChange?: (checked: boolean) => void
  icon?: ReactNode
  children?: ReactNode
}

export function Checkbox({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  color,
  size,
  radius,
  lineThrough,
  disableAnimation,
  name,
  value,
  checked,
  defaultChecked,
  indeterminate,
  disabled,
  readOnly,
  required,
  className,
  ref,
  onChange,
  onClick,
  onInvalid,
  onValueChange,
  icon,
  children,
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const group = useContext(CheckboxGroupContext)
  const initialCheckedRef = useRef(Boolean(defaultChecked))
  const [internalChecked, setInternalChecked] = useState(() => Boolean(defaultChecked))

  const resolvedValue = value ?? 'on'
  const snapshot = group?.snapshot
  const groupOptions = snapshot?.options

  const resolvedDisabled = Boolean(disabled || groupOptions?.disabled)
  const resolvedReadOnly = Boolean(readOnly || groupOptions?.readOnly)
  const resolvedChecked = snapshot
    ? snapshot.value.includes(resolvedValue)
    : checked ?? internalChecked
  const resolvedRequired =
    !resolvedReadOnly &&
    Boolean(
      required ||
        (groupOptions?.required &&
          groupOptions?.validationBehavior === 'native' &&
          !snapshot?.value.length),
    )

  const latestRef = useRef({
    snapshot,
    resolvedValue,
    checked,
    internalChecked,
    indeterminate,
    disabled,
    readOnly,
    required,
    resolvedDisabled,
    resolvedReadOnly,
  })
  latestRef.current = {
    snapshot,
    resolvedValue,
    checked,
    internalChecked,
    indeterminate,
    disabled,
    readOnly,
    required,
    resolvedDisabled,
    resolvedReadOnly,
  }

  const sync = useCallback((overrideSnapshot?: CheckboxGroupSnapshot, overrideChecked?: boolean) => {
    const input = inputRef.current
    if (!input) return
    const latest = latestRef.current
    const snap = overrideSnapshot ?? latest.snapshot
    const opts = snap?.options
    const isDisabled = Boolean(latest.disabled || opts?.disabled)
    const isReadOnly = Boolean(latest.readOnly || opts?.readOnly)
    const isChecked =
      overrideChecked !== undefined
        ? overrideChecked
        : snap
          ? snap.value.includes(latest.resolvedValue)
          : latest.checked ?? latest.internalChecked
    const isRequired =
      !isReadOnly &&
      Boolean(
        latest.required ||
          (opts?.required && opts?.validationBehavior === 'native' && !snap?.value.length),
      )

    input.defaultChecked = snap
      ? snap.defaultValue.includes(latest.resolvedValue)
      : initialCheckedRef.current
    input.checked = isChecked
    input.indeterminate = Boolean(latest.indeterminate)
    input.disabled = isDisabled
    input.required = isRequired
    input.setCustomValidity(isReadOnly ? '' : (snap?.nativeError ?? ''))
  }, [])

  useEffect(() => {
    sync()
  })

  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    const handleNativeChange = () => {
      if (latestRef.current.resolvedDisabled || latestRef.current.resolvedReadOnly) {
        sync()
      }
    }
    input.addEventListener('change', handleNativeChange)
    return () => {
      input.removeEventListener('change', handleNativeChange)
    }
  }, [sync])

  const register = group?.register
  useEffect(() => {
    if (register) return register(sync)
    const form = inputRef.current?.form
    if (!form) return
    return observeFormReset(form, () => {
      setInternalChecked(initialCheckedRef.current)
      sync(undefined, latestRef.current.checked ?? initialCheckedRef.current)
    })
  }, [register, sync])

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event)
    if (resolvedReadOnly) event.preventDefault()
  }

  const handleInvalid = (event: FormEvent<HTMLInputElement>) => {
    group?.reportInvalid()
    onInvalid?.(event)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (resolvedDisabled || resolvedReadOnly) {
      queueMicrotask(() => sync())
      return
    }
    const next = event.currentTarget.checked
    onChange?.(event)
    if (group) {
      group.select(event.currentTarget.value, next)
    } else if (checked === undefined) {
      setInternalChecked(next)
      sync(undefined, next)
    } else {
      sync()
    }
    onValueChange?.(next)
  }

  const resolvedLineThrough = lineThrough ?? groupOptions?.lineThrough
  const resolvedDisableAnimation = disableAnimation ?? groupOptions?.disableAnimation

  return (
    <label
      ref={ref}
      className={cls('checkbox', className)}
      data-color={color ?? groupOptions?.color}
      data-size={size ?? groupOptions?.size}
      data-radius={radius ?? groupOptions?.radius}
      data-line-through={resolvedLineThrough ? '' : undefined}
      data-disable-animation={resolvedDisableAnimation ? '' : undefined}
    >
      <span className="checkbox-icon-wrapper">
        <input
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={mergeAriaIds(ariaDescribedby, snapshot?.helperId)}
          aria-checked={indeterminate ? 'mixed' : undefined}
          aria-readonly={resolvedReadOnly ? 'true' : undefined}
          aria-required={
            groupOptions?.required && groupOptions?.validationBehavior === 'aria'
              ? 'true'
              : undefined
          }
          aria-invalid={snapshot?.invalid ? 'true' : undefined}
          ref={inputRef}
          className="checkbox-input"
          type="checkbox"
          name={groupOptions?.name ?? name}
          value={resolvedValue}
          checked={resolvedChecked}
          disabled={resolvedDisabled}
          readOnly={resolvedReadOnly}
          required={resolvedRequired}
          onClick={handleClick}
          onInvalid={handleInvalid}
          onChange={handleChange}
        />
        <span className="checkbox-icon" aria-hidden="true">
          {icon ?? (
            <svg
              viewBox="0 0 24 24"
              width="1em"
              height="1em"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
            >
              <polyline points="4 12 10 18 20 6" />
            </svg>
          )}
        </span>
      </span>
      {children != null && <span className="checkbox-label">{children}</span>}
    </label>
  )
}
