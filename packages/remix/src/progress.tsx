import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls, progressPercent } from '@umstack/core'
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

export function Progress(handle: Handle<ProgressProps & { setup?: ProgressSetup }>) {
  const setup = handle.props.setup ?? {}

  let { color, size, radius, striped, indeterminate, disableAnimation } = setup

  return () => {
    const {
    value: valueProp = 0,
    min: minProp = 0,
    max: maxProp = 100,
    label,
    valueLabel,
    showValueLabel,
    class: className,
    mix,
  } = handle.props

    let pct = progressPercent(valueProp, minProp, maxProp)
    let displayValue = valueLabel || `${Math.round(pct)}%`

    return (
      <div
        class={cls('progress', className)}
        data-color={color}
        data-size={size}
        data-radius={radius}
        {...(striped && { 'data-striped': '' })}
        {...(indeterminate && { 'data-indeterminate': '' })}
        {...(disableAnimation && { 'data-disable-animation': '' })}
        mix={mix}
      >
        <progress class="progress-native" max={100} value={indeterminate ? undefined : pct}
          aria-label={label} aria-valuetext={indeterminate ? undefined : displayValue} />
        {(label || showValueLabel) && (
          <div class="progress-label-wrapper">
            {label && <span class="progress-label">{label}</span>}
            {showValueLabel && <span class="progress-value">{displayValue}</span>}
          </div>
        )}
        <div aria-hidden="true" class="progress-track">
          <div
            class="progress-indicator"
            style={indeterminate ? undefined : `--progress-value: ${pct}%`}
          />
        </div>
      </div>
    )
  }
}
