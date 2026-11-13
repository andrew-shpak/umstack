import { Dynamic } from 'solid-js/web'
import {
  createUniqueId,
  createSignal,
  createEffect,
  onMount,
  onCleanup,
} from 'solid-js'
import type { JSX } from 'solid-js'
import { cls } from '@umstack/core'
import type { EmptyStateOptions } from '@umstack/core'
import '@umstack/core/css/empty-state'
export interface EmptyStateProps extends EmptyStateOptions {
  title: JSX.Element
  description?: string
  icon?: JSX.Element
  action?: JSX.Element
  children?: JSX.Element
  class?: string
}

export function EmptyState(p: EmptyStateProps) {
  const id = createUniqueId()
  return (
    <section
      class={cls('empty-state', p.class)}
      data-size={p.size ?? 'default'}
      data-variant={p.variant ?? 'framed'}
      data-shadow={p.shadow}
      data-disable-animation={p.disableAnimation ? '' : undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={p.description ? `${id}-description` : undefined}
    >
      {p.icon != null && (
        <div class="empty-state-icon" aria-hidden="true">
          {p.icon}
        </div>
      )}
      <div class="empty-state-body">
        <Dynamic
          component={`h${p.headingLevel ?? 3}`}
          class="empty-state-title"
          id={`${id}-title`}
        >
          {p.title}
        </Dynamic>
        {p.description && (
          <p class="empty-state-description" id={`${id}-description`}>
            {p.description}
          </p>
        )}
      </div>
      {(p.action != null || p.children != null) && (
        <div class="empty-state-actions">
          {p.action}
          {p.children}
        </div>
      )}
    </section>
  )
}
