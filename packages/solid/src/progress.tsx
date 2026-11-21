import '@umstack/core/css/progress'
import { cls, progressPercent } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { omit, Show } from 'solid-js'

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
  const others = omit(props,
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
    'class'
  )

  const value = () => props.value ?? 0
  const min = () => props.minValue ?? 0
  const max = () => props.maxValue ?? 100
  const pct = () => progressPercent(value(), min(), max())
  const displayValue = () => props.valueLabel || `${Math.round(pct())}%`

  return (
    <div
      class={cls('progress', props.class)}
      data-color={props.color}
      data-size={props.size}
      data-radius={props.radius}
      {...(props.striped ? { 'data-striped': '' } : {})}
      {...(props.indeterminate ? { 'data-indeterminate': '' } : {})}
      {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
      {...others}
    >
      <progress class="progress-native" max={100} value={props.indeterminate ? undefined : pct()}
        aria-label={props.label} aria-valuetext={props.indeterminate ? undefined : displayValue()} />
      <Show when={props.label || props.showValueLabel}>
        <div class="progress-label-wrapper">
          <Show when={props.label}>
            <span class="progress-label">{props.label}</span>
          </Show>
          <Show when={props.showValueLabel}>
            <span class="progress-value">{displayValue()}</span>
          </Show>
        </div>
      </Show>
      <div aria-hidden="true" class="progress-track">
        <div
          class="progress-indicator"
          style={props.indeterminate ? undefined : { '--progress-value': `${pct()}%` }}
        />
      </div>
    </div>
  )
}
