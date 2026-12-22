import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type { AlertVariant, SemanticColor, Radius } from '@umstack/core'
import '@umstack/core/css/alert'

export interface AlertSetup {
  variant?: AlertVariant
  color?: SemanticColor
  radius?: Radius
  dismissible?: boolean
}

export interface AlertProps {
  title?: string
  icon?: RemixNode
  children?: RemixNode
  onDismiss?: () => void
  class?: string
}

export function Alert(handle: Handle<AlertProps & { setup?: AlertSetup }>) {
  const setup = handle.props.setup ?? {}

  const {
    variant = 'flat',
    color = 'default',
    radius,
    dismissible = false,
  } = setup

  let alertEl: HTMLElement | undefined
  let currentOnDismiss: AlertProps['onDismiss']

  function handleDismiss() {
    if (!alertEl) return
    alertEl.dataset.dismissing = 'true'
  }

  return () => {
    const {
    title,
    icon,
    children,
    onDismiss,
    class: className,
  } = handle.props

    currentOnDismiss = onDismiss

    return (
      <div
        class={cls('alert', className)}
        role="alert"
        data-variant={variant}
        data-color={color}
        data-radius={radius}
        data-dismissible={dismissible ? 'true' : undefined}
        mix={[
          ref((node: HTMLElement, signal: AbortSignal) => {
            alertEl = node
            node.addEventListener('animationend', () => {
              if (node.dataset.dismissing === 'true') {
                node.dataset.dismissed = 'true'
                delete node.dataset.dismissing
                currentOnDismiss?.()
              }
            }, { signal })
            signal.addEventListener('abort', () => {
              alertEl = undefined
            })
          }),
        ]}
      >
        {icon && <span class="alert-icon" aria-hidden="true">{icon}</span>}
        <div class="alert-body">
          {title && <div class="alert-title">{title}</div>}
          {children && <div class="alert-description">{children}</div>}
        </div>
        {dismissible && (
          <button
            type="button"
            class="alert-close"
            aria-label="Dismiss"
            mix={[on('click', handleDismiss)]}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d={xIcon} />
            </svg>
          </button>
        )}
      </div>
    )
  }
}
