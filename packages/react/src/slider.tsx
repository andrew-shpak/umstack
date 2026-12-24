import '@umstack/core/css/slider'
import { cls, mergeAriaIds, progressPercent } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type Ref,
} from 'react'
import { observeFormReset } from './form-reset.js'

export interface SliderProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  color?: SemanticColor
  size?: Size
  min?: number
  max?: number
  step?: number
  value?: number
  defaultValue?: number
  label?: string
  showValue?: boolean
  disabled?: boolean
  name?: string
  className?: string
  ref?: Ref<HTMLDivElement>
  onChange?: (value: number) => void
}

export function Slider({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  color = 'default',
  size = 'md',
  min = 0,
  max = 100,
  step = 1,
  value: controlledValue,
  defaultValue,
  label,
  showValue,
  disabled,
  name,
  className,
  ref,
  onChange,
}: SliderProps) {
  const fieldId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const initialDefaultRef = useRef(defaultValue ?? min)
  const [uncontrolledValue, setUncontrolledValue] = useState(initialDefaultRef.current)
  const isControlled = controlledValue !== undefined
  const currentValue = isControlled ? controlledValue : uncontrolledValue

  const resolvedValue = Math.min(max, Math.max(min, currentValue))
  const pct = progressPercent(resolvedValue, min, max)

  const latestRef = useRef({ isControlled, resolvedValue, min, max })
  latestRef.current = { isControlled, resolvedValue, min, max }

  useEffect(() => {
    const form = inputRef.current?.form
    if (!form) return
    return observeFormReset(form, () => {
      const latest = latestRef.current
      if (latest.isControlled) {
        if (inputRef.current) inputRef.current.value = String(latest.resolvedValue)
        return
      }
      const resetValue = initialDefaultRef.current
      setUncontrolledValue(resetValue)
      if (inputRef.current) {
        inputRef.current.value = String(Math.min(latest.max, Math.max(latest.min, resetValue)))
      }
    })
  }, [])

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const val = Number(e.target.value)
      if (!isControlled) {
        setUncontrolledValue(val)
      }
      onChange?.(val)
    },
    [isControlled, onChange],
  )

  return (
    <div
      ref={ref}
      className={cls('slider', className)}
      data-color={color}
      data-size={size}
      data-disabled={disabled ? 'true' : undefined}
    >
      {(label || showValue) && (
        <div className="slider-label-wrapper">
          {label && <label htmlFor={fieldId} className="slider-label">{label}</label>}
          {showValue && <span className="slider-value">{resolvedValue}</span>}
        </div>
      )}
      <input
        ref={inputRef}
        id={fieldId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={mergeAriaIds(ariaDescribedby)}
        className="slider-input"
        type="range"
        name={name}
        value={resolvedValue}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        style={{ '--slider-percent': `${pct}%` } as CSSProperties}
        onChange={handleChange}
      />
    </div>
  )
}
