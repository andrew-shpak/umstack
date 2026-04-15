import '@umstack/core/css/breadcrumbs'
import { cls } from '@umstack/core'
import type { BreadcrumbUnderline, SemanticColor, Size, Radius } from '@umstack/core'
import { splitProps, type JSX, type ParentProps } from 'solid-js'

export interface BreadcrumbsProps extends ParentProps {
  size?: Size
  radius?: Radius
  color?: SemanticColor | 'foreground'
  underline?: BreadcrumbUnderline
  disabled?: boolean
  class?: string
}

export function Breadcrumbs(props: BreadcrumbsProps) {
  const [local, others] = splitProps(props, [
    'size', 'radius', 'color', 'underline', 'disabled', 'class', 'children',
  ])

  return (
    <nav aria-label="Breadcrumb">
      <ol
        class={cls('breadcrumbs', local.class)}
        data-size={local.size}
        data-radius={local.radius}
        data-color={local.color}
        data-underline={local.underline}
        data-disabled={local.disabled ? 'true' : undefined}
        {...others}
      >
        {local.children}
      </ol>
    </nav>
  )
}

export interface BreadcrumbItemProps extends ParentProps {
  href?: string
  isCurrent?: boolean
  disabled?: boolean
  separator?: JSX.Element
  startContent?: JSX.Element
  endContent?: JSX.Element
  class?: string
}

export function BreadcrumbItem(props: BreadcrumbItemProps) {
  const [local, others] = splitProps(props, [
    'href', 'isCurrent', 'disabled', 'separator', 'startContent',
    'endContent', 'class', 'children',
  ])

  return (
    <li
      class={cls('breadcrumb-item', local.class)}
      {...(local.isCurrent ? { 'data-current': '', 'aria-current': 'page' as const } : {})}
      {...others}
    >
      {local.startContent}
      {local.href && !local.isCurrent ? (
        <a class="breadcrumb-link" href={local.href}>
          {local.children}
        </a>
      ) : (
        <span>{local.children}</span>
      )}
      {local.endContent}
      {!local.isCurrent && (
        <span class="breadcrumb-separator" aria-hidden="true">
          {local.separator ?? (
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
