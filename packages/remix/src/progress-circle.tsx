import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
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
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function ProgressCircle(handle: Handle, setup: ProgressCircleSetup = {}) {
  let { color, size, strokeWidth = 3, indeterminate, disableAnimation } = setup

  return ({
    value: valueProp = 0,
    min: minProp = 0,
    max: maxProp = 100,
    class: className,
    children,
    mix,
  }: ProgressCircleProps) => {
    let pct = ((valueProp - minProp) / (maxProp - minProp)) * 100
    let offset = indeterminate ? 0 : CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE

    return (
      <div
        class={cls('progress-circle', className)}
        role="progressbar"
        aria-valuenow={indeterminate ? undefined : valueProp}
        aria-valuemin={minProp}
        aria-valuemax={maxProp}
        data-color={color}
        data-size={size}
        {...(indeterminate && { 'data-indeterminate': '' })}
        {...(disableAnimation && { 'data-disable-animation': '' })}
        mix={mix}
      >
        <svg class="progress-circle-track" viewBox="0 0 36 36" fill="none">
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
