import '@umstack/core/css/progress'
import { cls, progressPercent } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface ProgressProps {
  value?: number
  minValue?: number
  maxValue?: number
  color?: SemanticColor
  size?: Size
  radius?: Radius
  striped?: boolean
  indeterminate?: boolean
  label?: string
  valueLabel?: string
  showValueLabel?: boolean
  disableAnimation?: boolean
  className?: string
  ref?: Ref<HTMLDivElement>
}

export function Progress({
  value = 0,
  minValue = 0,
  maxValue = 100,
  color,
  size,
  radius,
  striped,
  indeterminate,
  label,
  valueLabel,
  showValueLabel,
  disableAnimation,
  className,
  ref,
}: ProgressProps) {
  const pct = progressPercent(value, minValue, maxValue)
  const displayValue = valueLabel || `${Math.round(pct)}%`

  return (
    <div
      ref={ref}
      className={cls('progress', className)}
      data-color={color}
      data-size={size}
      data-radius={radius}
      {...(striped ? { 'data-striped': '' } : {})}
      {...(indeterminate ? { 'data-indeterminate': '' } : {})}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      <progress className="progress-native" max={100} value={indeterminate ? undefined : pct}
        aria-label={label} aria-valuetext={indeterminate ? undefined : displayValue} />
      {(label || showValueLabel) && (
        <div className="progress-label-wrapper">
          {label && <span className="progress-label">{label}</span>}
          {showValueLabel && <span className="progress-value">{displayValue}</span>}
        </div>
      )}
      <div aria-hidden="true" className="progress-track">
        <div
          className="progress-indicator"
          style={indeterminate ? undefined : { '--progress-value': `${pct}%` } as React.CSSProperties}
        />
      </div>
    </div>
  )
}
