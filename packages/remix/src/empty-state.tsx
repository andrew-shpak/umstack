import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { Shadow } from '@umstack/core'
import '@umstack/core/css/empty-state'

export interface EmptyStateSetup {
  size?: 'default' | 'compact'
  variant?: 'framed' | 'unframed'
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  shadow?: Shadow
  disableAnimation?: boolean
}

export interface EmptyStateProps {
  title: RemixNode
  description?: string
  icon?: RemixNode
  action?: RemixNode
  children?: RemixNode
  class?: string
}

/** A labelled empty collection with a decorative icon and optional next actions. */
export function EmptyState(handle: Handle<EmptyStateProps & { setup?: EmptyStateSetup }>) {
  const setup = handle.props.setup ?? {}

  const { size = 'default', variant = 'framed', headingLevel = 3, shadow, disableAnimation } = setup
  const Title = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  const titleId = `${handle.id}-empty-state-title`
  const descriptionId = `${handle.id}-empty-state-description`

  return () => {
    const { title, description, icon, action, children, class: className } = handle.props
    return (
    <section
      class={cls('empty-state', className)}
      data-size={size}
      data-variant={variant}
      data-shadow={shadow}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
    >
      {icon != null && <div class="empty-state-icon" aria-hidden="true">{icon}</div>}
      <div class="empty-state-body">
        <Title class="empty-state-title" id={titleId}>{title}</Title>
        {description && <p class="empty-state-description" id={descriptionId}>{description}</p>}
      </div>
      {(action != null || children != null) && <div class="empty-state-actions">{action}{children}</div>}
    </section>
  )
  }
}
