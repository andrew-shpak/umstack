import '@umstack/core/css/progress-circle'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

const RADIUS = 16
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export interface ProgressCircleProps {
  value?: number
  minValue?: number
  maxValue?: number
  strokeWidth?: number
  color?: SemanticColor
  size?: Size
  indeterminate?: boolean
  disableAnimation?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function ProgressCircle({
  value = 0,
  minValue = 0,
  maxValue = 100,
  strokeWidth = 3,
  color,
  size,
  indeterminate,
  disableAnimation,
  className,
  children,
  ref,
}: ProgressCircleProps) {
  const pct = ((value - minValue) / (maxValue - minValue)) * 100
  const offset = indeterminate ? 0 : CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE

  return (
    <div
      ref={ref}
      className={cls('progress-circle', className)}
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : value}
      aria-valuemin={minValue}
      aria-valuemax={maxValue}
      data-color={color}
      data-size={size}
      {...(indeterminate ? { 'data-indeterminate': '' } : {})}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      <svg className="progress-circle-track" viewBox="0 0 36 36" fill="none">
        <circle className="progress-circle-bg" cx={18} cy={18} r={RADIUS} strokeWidth={strokeWidth} />
        <circle
          className="progress-circle-fill"
          cx={18}
          cy={18}
          r={RADIUS}
          strokeWidth={strokeWidth}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
      </svg>
      {children && <div className="progress-circle-content">{children}</div>}
    </div>
  )
}
