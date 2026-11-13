import '@umstack/core/css/link'
import { cls } from '@umstack/core'
import type { LinkColor, LinkUnderline, Size } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface LinkProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  href?: string
  color?: LinkColor
  size?: Size
  underline?: LinkUnderline
  block?: boolean
  disabled?: boolean
  external?: boolean
  showAnchorIcon?: boolean
  disableAnimation?: boolean
  className?: string
  ref?: Ref<HTMLAnchorElement>
  children?: ReactNode
}

export function Link({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  href,
  color = 'primary',
  size,
  underline,
  block,
  disabled,
  external,
  showAnchorIcon,
  disableAnimation,
  className,
  ref,
  children,
}: LinkProps) {
  return (
    <a
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      ref={ref}
      href={disabled ? undefined : href}
      className={cls('link', className)}
      data-color={color}
      data-size={size}
      data-underline={underline}
      {...(block ? { 'data-block': '' } : {})}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
      data-disabled={disabled ? 'true' : undefined}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
    >
      {children}
      {external && showAnchorIcon !== false && (
        <span className="link-icon" aria-hidden="true">
          <svg
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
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
