import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { BreadcrumbUnderline, SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/breadcrumbs'

export interface BreadcrumbsSetup {
  size?: Size
  radius?: Radius
  color?: SemanticColor | 'foreground'
  underline?: BreadcrumbUnderline
}

export interface BreadcrumbsProps {
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function Breadcrumbs(handle: Handle<BreadcrumbsProps & { setup?: BreadcrumbsSetup }>) {
  const setup = handle.props.setup ?? {}

  const { size, radius, color, underline } = setup

  return () => {
    const { disabled, class: className, children } = handle.props
    return (
    <nav aria-label="Breadcrumb">
      <ol
        class={cls('breadcrumbs', className)}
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
}

export interface BreadcrumbItemSetup {}

export interface BreadcrumbItemProps {
  href?: string
  isCurrent?: boolean
  startContent?: RemixNode
  endContent?: RemixNode
  separator?: RemixNode
  class?: string
  children?: RemixNode
}

export function BreadcrumbItem(handle: Handle<BreadcrumbItemProps & { setup?: BreadcrumbItemSetup }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const {
    href,
    isCurrent,
    startContent,
    endContent,
    separator,
    class: className,
    children,
  } = handle.props
    return (
    <li
      class={cls('breadcrumb-item', className)}
      {...(isCurrent ? { 'data-current': '', 'aria-current': 'page' as const } : {})}
    >
      {startContent}
      {href && !isCurrent ? (
        <a class="breadcrumb-link" href={href}>
          {children}
        </a>
      ) : (
        <span>{children}</span>
      )}
      {endContent}
      {!isCurrent && (
        <span class="breadcrumb-separator" aria-hidden="true">
          {separator ?? (
            <svg
              viewBox="0 0 24 24"
              width="1em"
              height="1em"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polyline points="9 6 15 12 9 18" />
            </svg>
          )}
        </span>
      )}
    </li>
  )
  }
}
