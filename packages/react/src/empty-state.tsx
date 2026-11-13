import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cls } from '@umstack/core'
import type { EmptyStateOptions } from '@umstack/core'
import '@umstack/core/css/empty-state'
export interface EmptyStateProps extends EmptyStateOptions {
  title: ReactNode
  description?: string
  icon?: ReactNode
  action?: ReactNode
  children?: ReactNode
  className?: string
}

export function EmptyState(p: EmptyStateProps) {
  const id = useId()
  const Heading = `h${p.headingLevel ?? 3}` as 'h1'
  return (
    <section
      className={cls('empty-state', p.className)}
      data-size={p.size ?? 'default'}
      data-variant={p.variant ?? 'framed'}
      data-shadow={p.shadow}
      data-disable-animation={p.disableAnimation ? '' : undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={p.description ? `${id}-description` : undefined}
    >
      {p.icon != null && (
        <div className="empty-state-icon" aria-hidden="true">
          {p.icon}
        </div>
      )}
      <div className="empty-state-body">
        <Heading className="empty-state-title" id={`${id}-title`}>
          {p.title}
        </Heading>
        {p.description && (
          <p className="empty-state-description" id={`${id}-description`}>
            {p.description}
          </p>
        )}
      </div>
      {(p.action != null || p.children != null) && (
        <div className="empty-state-actions">
          {p.action}
          {p.children}
        </div>
      )}
    </section>
  )
}
