import '@umstack/core/css/breadcrumbs'
import { cls } from '@umstack/core'
import type { BreadcrumbUnderline, SemanticColor, Size, Radius } from '@umstack/core'
import { omit, type ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

export interface BreadcrumbsProps extends ParentProps {
  size?: Size
  radius?: Radius
  color?: SemanticColor | 'foreground'
  underline?: BreadcrumbUnderline
  disabled?: boolean
  class?: string
}

export function Breadcrumbs(props: BreadcrumbsProps) {
  const others = omit(props,
    'size', 'radius', 'color', 'underline', 'disabled', 'class', 'children'
  )

  return (
    <nav aria-label="Breadcrumb">
      <ol
        class={cls('breadcrumbs', props.class)}
        data-size={props.size}
        data-radius={props.radius}
        data-color={props.color}
        data-underline={props.underline}
        data-disabled={props.disabled ? 'true' : undefined}
        {...others}
      >
        {props.children}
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
  const others = omit(props,
    'href', 'isCurrent', 'disabled', 'separator', 'startContent',
    'endContent', 'class', 'children'
  )

  return (
    <li
      class={cls('breadcrumb-item', props.class)}
      {...(props.isCurrent ? { 'data-current': '', 'aria-current': 'page' as const } : {})}
      {...others}
    >
      {props.startContent}
      {props.href && !props.isCurrent ? (
        <a class="breadcrumb-link" href={props.href}>
          {props.children}
        </a>
      ) : (
        <span>{props.children}</span>
      )}
      {props.endContent}
      {!props.isCurrent && (
        <span class="breadcrumb-separator" aria-hidden="true">
          {props.separator ?? (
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
