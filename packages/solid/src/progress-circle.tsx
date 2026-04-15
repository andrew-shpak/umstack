import '@umstack/core/css/progress-circle'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { splitProps, Show, type ParentProps } from 'solid-js'

const RADIUS = 16
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export interface ProgressCircleProps extends ParentProps {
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
  const [local, others] = splitProps(props, [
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
  ])

  const value = () => local.value ?? 0
  const min = () => local.minValue ?? 0
  const max = () => local.maxValue ?? 100
  const sw = () => local.strokeWidth ?? 3
  const pct = () => ((value() - min()) / (max() - min())) * 100
  const offset = () => local.indeterminate ? 0 : CIRCUMFERENCE - (pct() / 100) * CIRCUMFERENCE

  return (
    <div
      class={cls('progress-circle', local.class)}
      role="progressbar"
      aria-valuenow={local.indeterminate ? undefined : value()}
      aria-valuemin={min()}
      aria-valuemax={max()}
      data-color={local.color}
      data-size={local.size}
      {...(local.indeterminate ? { 'data-indeterminate': '' } : {})}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      {...others}
    >
      <svg class="progress-circle-track" viewBox="0 0 36 36" fill="none">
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
      <Show when={local.children}>
        <div class="progress-circle-content">{local.children}</div>
      </Show>
    </div>
  )
}
