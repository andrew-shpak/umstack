import '@umstack/core/css/breadcrumbs'
import { cls } from '@umstack/core'
import type { BreadcrumbUnderline, SemanticColor, Size, Radius } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface BreadcrumbsProps {
  size?: Size
  radius?: Radius
  color?: SemanticColor | 'foreground'
  underline?: BreadcrumbUnderline
  disabled?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function Breadcrumbs({
  size,
  radius,
  color,
  underline,
  disabled,
  className,
  children,
  ref,
}: BreadcrumbsProps) {
  return (
    <nav ref={ref} aria-label="Breadcrumb">
      <ol
        className={cls('breadcrumbs', className)}
        data-size={size}
        data-radius={radius}
        data-color={color}
        data-underline={underline}
        data-disabled={disabled ? 'true' : undefined}
      >
        {children}
      </ol>
    </nav>
  )
}

export interface BreadcrumbItemProps {
  href?: string
  isCurrent?: boolean
  disabled?: boolean
  separator?: ReactNode
  startContent?: ReactNode
  endContent?: ReactNode
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLLIElement>
}

export function BreadcrumbItem({
  href,
  isCurrent,
  disabled,
  separator,
  startContent,
  endContent,
  className,
  children,
  ref,
}: BreadcrumbItemProps) {
  return (
    <li
      ref={ref}
      className={cls('breadcrumb-item', className)}
      {...(isCurrent ? { 'data-current': '', 'aria-current': 'page' as const } : {})}
    >
      {startContent}
      {href && !isCurrent ? (
        <a className="breadcrumb-link" href={href}>
          {children}
        </a>
      ) : (
        <span>{children}</span>
      )}
      {endContent}
      {!isCurrent && (
        <span className="breadcrumb-separator" aria-hidden="true">
          {separator ?? (
            <svg
              viewBox="0 0 24 24"
              width="1em"
              height="1em"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <polyline points="9 6 15 12 9 18" />
            </svg>
          )}
        </span>
      )}
    </li>
  )
}
