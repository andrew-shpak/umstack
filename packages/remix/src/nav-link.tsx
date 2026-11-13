import { on } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { navigationAttributes } from './navigation.js'
import type { LinkNavigationProps } from './navigation.js'
import { cls } from '@umstack/core'
import type { Size } from '@umstack/core'
import '@umstack/core/css/nav-link'

export interface NavLinkSetup {
  size?: Size
  disableAnimation?: boolean
}

export interface NavLinkProps extends LinkNavigationProps {
  mix?: MixValue<HTMLAnchorElement>
  href?: string
  active?: boolean
  disabled?: boolean
  title?: string
  ariaLabel?: string
  icon?: RemixNode
  startContent?: RemixNode
  endContent?: RemixNode
  class?: string
  children?: RemixNode
  onClick?: (event: MouseEvent) => void
}

/** A navigation destination with an explicit current-page state. */
export function NavLink(handle: Handle<NavLinkProps & { setup?: NavLinkSetup }>) {
  const setup = handle.props.setup ?? {}
  const signal = handle.signal

  const { size, disableAnimation } = setup

  return () => {
    const { href, active, disabled, title, ariaLabel, icon, startContent, endContent, class: className, children, onClick } = handle.props
    return (
    <a
      {...(!disabled ? navigationAttributes(handle.props) : {})}
      data-rmx-prefetch={!disabled && !handle.props.documentNavigation ? handle.props.prefetch : undefined}
      class={cls('nav-link', className)}
      href={disabled ? undefined : href}
      title={title}
      aria-label={ariaLabel}
      aria-current={active ? 'page' : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      data-active={active ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-size={size}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
      mix={[
        handle.props.mix,
        on('click', (event) => {
          if (signal.aborted) return
          if (disabled) {
            event.preventDefault()
            event.stopImmediatePropagation()
            return
          }
          onClick?.(event)
        }),
        on('auxclick', (event) => {
          if (!disabled) return
          event.preventDefault()
          event.stopImmediatePropagation()
        }),
        on('keydown', (event) => {
          if (!disabled || (event.key !== 'Enter' && event.key !== ' ')) return
          event.preventDefault()
          event.stopImmediatePropagation()
        }),
      ]}
    >
      {icon != null && <span class="nav-link-icon" aria-hidden="true">{icon}</span>}
      {startContent != null && <span class="nav-link-start">{startContent}</span>}
      <span class="nav-link-label">{children}</span>
      {endContent != null && <span class="nav-link-end">{endContent}</span>}
    </a>
  )
  }
}
