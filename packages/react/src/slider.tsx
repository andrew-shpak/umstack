import '@umstack/core/css/slider'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { useState, useCallback, type Ref, type ChangeEvent } from 'react'

export interface SliderProps {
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
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? min)
  const isControlled = controlledValue !== undefined
  const currentValue = isControlled ? controlledValue : uncontrolledValue

  const resolvedValue = Math.min(max, Math.max(min, currentValue))
  const range = Math.max(max - min, 1)
  const pct = ((resolvedValue - min) / range) * 100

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
          {label && <label className="slider-label">{label}</label>}
          {showValue && <span className="slider-value">{resolvedValue}</span>}
        </div>
      )}
      <input
        className="slider-input"
        type="range"
        name={name}
        value={resolvedValue}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        style={{ '--slider-percent': `${pct}%` } as React.CSSProperties}
        onChange={handleChange}
      />
    </div>
  )
}
