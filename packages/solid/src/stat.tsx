import {
  createUniqueId,
  createSignal,
  createEffect,
  onMount,
  onCleanup,
} from 'solid-js'
import type { JSX } from 'solid-js'
import { cls, statDirectionLabels, statDirectionSymbols } from '@umstack/core'
import type { StatOptions } from '@umstack/core'
import '@umstack/core/css/stat'
export interface StatProps extends StatOptions {
  label: JSX.Element
  value: JSX.Element
  description?: JSX.Element
  trend?: JSX.Element
  icon?: JSX.Element
  children?: JSX.Element
  class?: string
}

export function Stat(p: StatProps) {
  const id = createUniqueId()
  return (
    <div
      class={cls('stat', p.class)}
      role="group"
      aria-labelledby={`${id}-label`}
      aria-describedby={
        [
          p.description != null && `${id}-description`,
          p.trend != null && `${id}-trend`,
        ]
          .filter(Boolean)
          .join(' ') || undefined
      }
      data-tone={p.tone ?? 'default'}
      data-variant={p.variant ?? 'card'}
      data-accent-value={p.accentValue ? '' : undefined}
      data-disable-animation={p.disableAnimation ? '' : undefined}
    >
      {p.icon != null && (
        <span class="stat-icon" aria-hidden="true">
          {p.icon}
        </span>
      )}
      <div class="stat-body">
        <dl class="stat-metric">
          <dt class="stat-label" id={`${id}-label`}>
            {p.label}
          </dt>
          <dd class="stat-value">{p.value}</dd>
        </dl>
        {p.description != null && (
          <p class="stat-description" id={`${id}-description`}>
            {p.description}
          </p>
        )}
        {p.trend != null && (
          <p class="stat-trend" id={`${id}-trend`} data-direction={p.direction}>
            {p.direction && (
              <>
                <span class="stat-trend-symbol" aria-hidden="true">
                  {statDirectionSymbols[p.direction]}
                </span>
                <span class="stat-trend-direction">
                  {statDirectionLabels[p.direction]}
                </span>
              </>
            )}
            {p.trend}
          </p>
        )}
        {p.children != null && <div class="stat-extra">{p.children}</div>}
      </div>
    </div>
  )
}
