import '@umstack/core/css/alert'
import { cls, xIcon } from '@umstack/core'
import type { AlertVariant, SemanticColor, Radius } from '@umstack/core'
import { omit, createSignal, type ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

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
  const others = omit(props,
    'variant', 'color', 'radius', 'title', 'icon',
    'dismissible', 'class', 'children', 'onDismiss'
  )

  const [dismissing, setDismissing] = createSignal(false)
  const [dismissed, setDismissed] = createSignal(false)

  const handleDismiss = () => setDismissing(true)

  const handleAnimationEnd = () => {
    if (dismissing()) {
      setDismissed(true)
      setDismissing(false)
      props.onDismiss?.()
    }
  }

  return (
    <>
      {!dismissed() && (
        <div
          class={cls('alert', props.class)}
          role="alert"
          data-variant={props.variant ?? 'flat'}
          data-color={props.color ?? 'default'}
          data-radius={props.radius}
          data-dismissible={props.dismissible ? 'true' : undefined}
          data-dismissing={dismissing() ? 'true' : undefined}
          onAnimationEnd={handleAnimationEnd}
          {...others}
        >
          {props.icon && <span class="alert-icon" aria-hidden="true">{props.icon}</span>}
          <div class="alert-body">
            {props.title && <div class="alert-title">{props.title}</div>}
            {props.children && <div class="alert-description">{props.children}</div>}
          </div>
          {props.dismissible && (
            <button type="button" class="alert-close" aria-label="Dismiss" onClick={handleDismiss}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d={xIcon} />
              </svg>
            </button>
          )}
        </div>
      )}
    </>
  )
}
