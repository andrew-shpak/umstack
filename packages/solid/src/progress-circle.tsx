import '@umstack/core/css/progress-circle'
import { cls, progressPercent } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { omit, Show, type ParentProps } from 'solid-js'

const RADIUS = 16
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export interface ProgressCircleProps extends ParentProps {
  label?: string
  value?: number
  minValue?: number
  maxValue?: number
  strokeWidth?: number
  color?: SemanticColor
  size?: Size
  indeterminate?: boolean
  disableAnimation?: boolean
  class?: string
}

export function ProgressCircle(props: ProgressCircleProps) {
  const others = omit(props,
    'value',
    'minValue',
    'maxValue',
    'strokeWidth',
    'color',
    'size',
    'indeterminate',
    'disableAnimation',
    'class',
    'children',
    'label'
  )

  const value = () => props.value ?? 0
  const min = () => props.minValue ?? 0
  const max = () => props.maxValue ?? 100
  const sw = () => props.strokeWidth ?? 3
  const pct = () => progressPercent(value(), min(), max())
  const offset = () => props.indeterminate ? 0 : CIRCUMFERENCE - (pct() / 100) * CIRCUMFERENCE

  return (
    <div
      class={cls('progress-circle', props.class)}
      data-color={props.color}
      data-size={props.size}
      {...(props.indeterminate ? { 'data-indeterminate': '' } : {})}
      {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
      {...others}
    >
      <progress class="progress-native" max={100} value={props.indeterminate ? undefined : pct()}
        aria-label={props.label ?? 'Progress'} aria-valuetext={props.indeterminate ? undefined : pct() + '%'} />
      <svg aria-hidden="true" class="progress-circle-track" viewBox="0 0 36 36" fill="none">
        <circle class="progress-circle-bg" cx="18" cy="18" r={RADIUS} stroke-width={sw()} />
        <circle
          class="progress-circle-fill"
          cx="18"
          cy="18"
          r={RADIUS}
          stroke-width={sw()}
          stroke-dasharray={String(CIRCUMFERENCE)}
          stroke-dashoffset={String(offset())}
          stroke-linecap="round"
          transform="rotate(-90 18 18)"
        />
      </svg>
      <Show when={props.children}>
        <div class="progress-circle-content">{props.children}</div>
      </Show>
    </div>
  )
}
