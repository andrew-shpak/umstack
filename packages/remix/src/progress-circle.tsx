import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls, progressPercent } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/progress-circle'

const RADIUS = 16
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export interface ProgressCircleSetup {
  color?: SemanticColor
  size?: Size
  strokeWidth?: number
  indeterminate?: boolean
  disableAnimation?: boolean
}

export interface ProgressCircleProps {
  value?: number
  min?: number
  max?: number
  class?: string
  label?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function ProgressCircle(handle: Handle<ProgressCircleProps & { setup?: ProgressCircleSetup }>) {
  const setup = handle.props.setup ?? {}

  let { color, size, strokeWidth = 3, indeterminate, disableAnimation } = setup

  return () => {
    const {
    value: valueProp = 0,
    min: minProp = 0,
    max: maxProp = 100,
    class: className,
    children,
    label,
    mix,
  } = handle.props

    let pct = progressPercent(valueProp, minProp, maxProp)
    let offset = indeterminate ? 0 : CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE

    return (
      <div
        class={cls('progress-circle', className)}
        data-color={color}
        data-size={size}
        {...(indeterminate && { 'data-indeterminate': '' })}
        {...(disableAnimation && { 'data-disable-animation': '' })}
        mix={mix}
      >
        <progress class="progress-native" max={100} value={indeterminate ? undefined : pct}
          aria-label={label ?? 'Progress'} aria-valuetext={indeterminate ? undefined : pct + '%'} />
        <svg aria-hidden="true" class="progress-circle-track" viewBox="0 0 36 36" fill="none">
          <circle class="progress-circle-bg" cx="18" cy="18" r={RADIUS} stroke-width={strokeWidth} />
          <circle
            class="progress-circle-fill"
            cx="18"
            cy="18"
            r={RADIUS}
            stroke-width={strokeWidth}
            stroke-dasharray={CIRCUMFERENCE}
            stroke-dashoffset={offset}
            stroke-linecap="round"
            transform="rotate(-90 18 18)"
          />
        </svg>
        {children && <div class="progress-circle-content">{children}</div>}
      </div>
    )
  }
}
