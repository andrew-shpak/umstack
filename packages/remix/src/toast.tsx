import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, ToastTimer, bindToastTimer } from '@umstack/core'
import '@umstack/core/css/toast'

export interface ToastRegionSetup {
  placement?: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'
}

export interface ToastRegionProps {
  label?: string
  class?: string
  children?: RemixNode
}

export function ToastRegion(handle: Handle<ToastRegionProps & { setup?: ToastRegionSetup }>) {
  const setup = handle.props.setup ?? {}

  let { placement } = setup
  const bind = ref((node: HTMLDivElement, signal) => {
    node.showPopover()
    signal.addEventListener('abort', () => {
      if (node.matches(':popover-open')) node.hidePopover()
    }, { once: true })
  })

  return () => {
    const { class: className, children, label = 'Notifications' } = handle.props
    return (
    <div
      class={cls('toast-region', className)}
      popover="manual"
      mix={bind}
      data-placement={placement}
      role="region"
      aria-label={label}
      aria-live="polite"
    >
      {children}
    </div>
  )
  }
}

export interface ToastSetup {
  color?: string
  variant?: 'solid' | 'bordered' | 'flat' | 'faded'
  closeable?: boolean
}

export interface ToastProps {
  /** Milliseconds; zero disables automatic dismissal. Defaults to 5000. */
  duration?: number
  title?: RemixNode
  icon?: RemixNode
  onClose?: () => void
  class?: string
  children?: RemixNode
}

export function Toast(handle: Handle<ToastProps & { setup?: ToastSetup }>) {
  const setup = handle.props.setup ?? {}

  let { color, variant, closeable } = setup

  let props: ToastProps = {}
  let node: HTMLDivElement | undefined
  let lastDuration: number | undefined
  const dismiss = () => { timer.stop(); props.onClose?.() }
  const timer = new ToastTimer(dismiss)
  const syncDuration = () => {
    if (!node) return
    const value = props.duration ?? 5000
    const duration = Number.isFinite(value) && value > 0 ? value : 0
    if (duration !== lastDuration) { lastDuration = duration; timer.start(duration) }
  }
  const bind = ref((element: HTMLDivElement, signal) => {
    node = element
    const cleanup = bindToastTimer(element, timer)
    syncDuration()
    signal.addEventListener('abort', () => { cleanup(); timer.stop(); node = undefined }, { once: true })
  })

  return () => {
    const next = handle.props

    props = next
    const { title, icon, class: className, children, duration = 5000 } = props
    handle.queueTask(syncDuration)
    return (
    <div
      class={cls('toast', className)}
      role="alert"
      mix={bind}
      data-variant={variant}
      data-color={color}
    >
      {icon && <span class="toast-icon" aria-hidden="true">{icon}</span>}
      <div class="toast-body">
        {title && <div class="toast-title">{title}</div>}
        {children && <div class="toast-description">{children}</div>}
      </div>
      {closeable && (
        <button
          type="button"
          class="toast-close"
          aria-label="Dismiss"
          mix={[on('click', dismiss)]}
        >
          <svg
            aria-hidden="true"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="18" x2="6" y1="6" y2="18" />
            <line x1="6" x2="18" y1="6" y2="18" />
          </svg>
        </button>
      )}
      {Number.isFinite(duration) && duration > 0 && <div key={duration} class="toast-progress" aria-hidden="true" style={{ '--toast-duration': `${duration}ms` }} />}
    </div>
    )
  }
}
