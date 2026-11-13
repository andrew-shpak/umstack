import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { LinkColor, LinkUnderline, Size } from '@umstack/core'
import '@umstack/core/css/link'

export interface LinkSetup {
  color?: LinkColor
  size?: Size
  underline?: LinkUnderline
  block?: boolean
  external?: boolean
  showAnchorIcon?: boolean
  disableAnimation?: boolean
}

export interface LinkProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  href?: string
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function Link(handle: Handle, setup: LinkSetup = {}) {
  let { color, size, underline, block, external, showAnchorIcon, disableAnimation } = setup

  return ({
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby, href, disabled, class: className, children }: LinkProps) => (
    <a
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
      href={disabled ? undefined : href}
      class={cls('link', className)}
      data-color={color}
      data-size={size}
      data-underline={underline}
      {...(block && { 'data-block': '' })}
      {...(disableAnimation && { 'data-disable-animation': '' })}
      data-disabled={disabled ? 'true' : undefined}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
    >
      {children}
      {external && showAnchorIcon !== false && (
        <span class="link-icon" aria-hidden="true">
          <svg
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" x2="21" y1="14" y2="3" />
          </svg>
        </span>
      )}
    </a>
  )
}
