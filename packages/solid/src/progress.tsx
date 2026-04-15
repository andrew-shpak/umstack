import '@umstack/core/css/progress'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { splitProps, Show } from 'solid-js'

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
  class?: string
}

export function Progress(props: ProgressProps) {
  const [local, others] = splitProps(props, [
    'value',
    'minValue',
    'maxValue',
    'color',
    'size',
    'radius',
    'striped',
    'indeterminate',
    'label',
    'valueLabel',
    'showValueLabel',
    'disableAnimation',
    'class',
  ])

  const value = () => local.value ?? 0
  const min = () => local.minValue ?? 0
  const max = () => local.maxValue ?? 100
  const safeRange = () => max() - min() || 1
  const pct = () => Math.min(100, Math.max(0, ((value() - min()) / safeRange()) * 100))
  const displayValue = () => local.valueLabel || `${Math.round(pct())}%`

  return (
    <div
      class={cls('progress', local.class)}
      role="progressbar"
      aria-valuenow={local.indeterminate ? undefined : value()}
      aria-valuemin={min()}
      aria-valuemax={max()}
      aria-label={local.label}
      aria-valuetext={local.indeterminate ? undefined : displayValue()}
      data-color={local.color}
      data-size={local.size}
      data-radius={local.radius}
      {...(local.striped ? { 'data-striped': '' } : {})}
      {...(local.indeterminate ? { 'data-indeterminate': '' } : {})}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      {...others}
    >
      <Show when={local.label || local.showValueLabel}>
        <div class="progress-label-wrapper">
          <Show when={local.label}>
            <span class="progress-label">{local.label}</span>
          </Show>
          <Show when={local.showValueLabel}>
            <span class="progress-value">{displayValue()}</span>
          </Show>
        </div>
      </Show>
      <div class="progress-track">
        <div
          class="progress-indicator"
          style={local.indeterminate ? undefined : { '--progress-value': `${pct()}%` }}
        />
      </div>
    </div>
  )
}
