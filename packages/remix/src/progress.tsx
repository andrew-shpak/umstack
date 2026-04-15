import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/progress'

export interface ProgressSetup {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  striped?: boolean
  indeterminate?: boolean
  disableAnimation?: boolean
}

export interface ProgressProps {
  value?: number
  min?: number
  max?: number
  label?: string
  valueLabel?: string
  showValueLabel?: boolean
  class?: string
  mix?: MixValue<HTMLDivElement>
}

export function Progress(handle: Handle, setup: ProgressSetup = {}) {
  let { color, size, radius, striped, indeterminate, disableAnimation } = setup

  return ({
    value: valueProp = 0,
    min: minProp = 0,
    max: maxProp = 100,
    label,
    valueLabel,
    showValueLabel,
    class: className,
    mix,
  }: ProgressProps) => {
    let safeRange = maxProp - minProp || 1
    let pct = Math.min(100, Math.max(0, ((valueProp - minProp) / safeRange) * 100))
    let displayValue = valueLabel || `${Math.round(pct)}%`

    return (
      <div
        class={cls('progress', className)}
        role="progressbar"
        aria-valuenow={indeterminate ? undefined : valueProp}
        aria-valuemin={minProp}
        aria-valuemax={maxProp}
        aria-label={label}
        aria-valuetext={indeterminate ? undefined : displayValue}
        data-color={color}
        data-size={size}
        data-radius={radius}
        {...(striped && { 'data-striped': '' })}
        {...(indeterminate && { 'data-indeterminate': '' })}
        {...(disableAnimation && { 'data-disable-animation': '' })}
        mix={mix}
      >
        {(label || showValueLabel) && (
          <div class="progress-label-wrapper">
            {label && <span class="progress-label">{label}</span>}
            {showValueLabel && <span class="progress-value">{displayValue}</span>}
          </div>
        )}
        <div class="progress-track">
          <div
            class="progress-indicator"
            style={indeterminate ? undefined : `--progress-value: ${pct}%`}
          />
        </div>
      </div>
    )
  }
}
