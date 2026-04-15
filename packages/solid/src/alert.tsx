import '@umstack/core/css/alert'
import { cls, xIcon } from '@umstack/core'
import type { AlertVariant, SemanticColor, Radius } from '@umstack/core'
import { splitProps, createSignal, type JSX, type ParentProps } from 'solid-js'

export interface AlertProps extends ParentProps {
  variant?: AlertVariant
  color?: SemanticColor
  radius?: Radius
  title?: string
  icon?: JSX.Element
  dismissible?: boolean
  class?: string
  onDismiss?: () => void
}

export function Alert(props: AlertProps) {
  const [local, others] = splitProps(props, [
    'variant', 'color', 'radius', 'title', 'icon',
    'dismissible', 'class', 'children', 'onDismiss',
  ])

  const [dismissing, setDismissing] = createSignal(false)
  const [dismissed, setDismissed] = createSignal(false)

  const handleDismiss = () => setDismissing(true)

  const handleAnimationEnd = () => {
    if (dismissing()) {
      setDismissed(true)
      setDismissing(false)
      local.onDismiss?.()
    }
  }

  return (
    <>
      {!dismissed() && (
        <div
          class={cls('alert', local.class)}
          role="alert"
          data-variant={local.variant ?? 'flat'}
          data-color={local.color ?? 'default'}
          data-radius={local.radius}
          data-dismissible={local.dismissible ? 'true' : undefined}
          data-dismissing={dismissing() ? 'true' : undefined}
          onAnimationEnd={handleAnimationEnd}
          {...others}
        >
          {local.icon && <span class="alert-icon">{local.icon}</span>}
          <div class="alert-body">
            {local.title && <div class="alert-title">{local.title}</div>}
            {local.children && <div class="alert-description">{local.children}</div>}
          </div>
          {local.dismissible && (
            <button type="button" class="alert-close" aria-label="Dismiss" onClick={handleDismiss}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d={xIcon} />
              </svg>
            </button>
          )}
        </div>
      )}
    </>
  )
}
