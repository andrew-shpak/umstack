import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cls, statDirectionLabels, statDirectionSymbols } from '@umstack/core'
import type { StatOptions } from '@umstack/core'
import '@umstack/core/css/stat'
export interface StatProps extends StatOptions {
  label: ReactNode
  value: ReactNode
  description?: ReactNode
  trend?: ReactNode
  icon?: ReactNode
  children?: ReactNode
  className?: string
}

export function Stat(p: StatProps) {
  const id = useId()
  return (
    <div
      className={cls('stat', p.className)}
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
        <span className="stat-icon" aria-hidden="true">
          {p.icon}
        </span>
      )}
      <div className="stat-body">
        <dl className="stat-metric">
          <dt className="stat-label" id={`${id}-label`}>
            {p.label}
          </dt>
          <dd className="stat-value">{p.value}</dd>
        </dl>
        {p.description != null && (
          <p className="stat-description" id={`${id}-description`}>
            {p.description}
          </p>
        )}
        {p.trend != null && (
          <p
            className="stat-trend"
            id={`${id}-trend`}
            data-direction={p.direction}
          >
            {p.direction && (
              <>
                <span className="stat-trend-symbol" aria-hidden="true">
                  {statDirectionSymbols[p.direction]}
                </span>
                <span className="stat-trend-direction">
                  {statDirectionLabels[p.direction]}
                </span>
              </>
            )}
            {p.trend}
          </p>
        )}
        {p.children != null && <div className="stat-extra">{p.children}</div>}
      </div>
    </div>
  )
}
