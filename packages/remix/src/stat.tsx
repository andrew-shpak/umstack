import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor } from '@umstack/core'
import '@umstack/core/css/stat'

export type StatTone = SemanticColor | 'blue' | 'green' | 'purple'
export type StatVariant = 'card' | 'metric' | 'panel'
export type StatDirection = 'up' | 'down' | 'neutral'

export interface StatSetup {
  tone?: StatTone
  variant?: StatVariant
  accentValue?: boolean
  disableAnimation?: boolean
}

export interface StatProps {
  label: RemixNode
  value: RemixNode
  description?: RemixNode
  trend?: RemixNode
  direction?: StatDirection
  icon?: RemixNode
  children?: RemixNode
  class?: string
  mix?: MixValue<HTMLDivElement>
}

const directionLabels: Record<StatDirection, string> = {
  up: 'Increasing: ',
  down: 'Decreasing: ',
  neutral: 'Unchanged: ',
}
const directionSymbols: Record<StatDirection, string> = { up: '↑', down: '↓', neutral: '→' }

/** A labeled metric with the surfaces and icon wells used by UMSystem StatTile. */
export function Stat(handle: Handle<StatProps & { setup?: StatSetup }>) {
  const setup = handle.props.setup ?? {}

  const { tone = 'default', variant = 'card', accentValue, disableAnimation } = setup
  const id = `${handle.id}-stat`

  return () => {
    const props = handle.props

    const hasDescription = props.description != null
    const hasTrend = props.trend != null
    const describedBy = [hasDescription ? `${id}-description` : '', hasTrend ? `${id}-trend` : ''].filter(Boolean).join(' ')

    return (
      <div
        class={cls('stat', props.class)}
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy || undefined}
        data-tone={tone}
        data-variant={variant}
        data-accent-value={accentValue ? '' : undefined}
        data-disable-animation={disableAnimation ? '' : undefined}
        mix={props.mix}
      >
        {props.icon != null && <span class="stat-icon" aria-hidden="true">{props.icon}</span>}
        <div class="stat-body">
          <dl class="stat-metric">
            <dt class="stat-label" id={`${id}-label`}>{props.label}</dt>
            <dd class="stat-value">{props.value}</dd>
          </dl>
          {hasDescription && <p class="stat-description" id={`${id}-description`}>{props.description}</p>}
          {hasTrend && (
            <p class="stat-trend" id={`${id}-trend`} data-direction={props.direction}>
              {props.direction && <span class="stat-trend-symbol" aria-hidden="true">{directionSymbols[props.direction]}</span>}
              {props.direction && <span class="stat-trend-direction">{directionLabels[props.direction]}</span>}
              {props.trend}
            </p>
          )}
          {props.children != null && <div class="stat-extra">{props.children}</div>}
        </div>
      </div>
    )
  }
}
