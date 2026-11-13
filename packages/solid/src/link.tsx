import '@umstack/core/css/link'
import { cls } from '@umstack/core'
import type { LinkColor, LinkUnderline, Size } from '@umstack/core'
import { splitProps, Show, type JSX, type ParentProps } from 'solid-js'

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
  class?: string
  children?: JSX.Element
}

export function Link(props: LinkProps) {
  const [local, others] = splitProps(props, [
    'href',
    'color',
    'size',
    'underline',
    'block',
    'disabled',
    'external',
    'showAnchorIcon',
    'disableAnimation',
    'class',
    'children',
  ])

  return (
    <a
      href={local.disabled ? undefined : local.href}
      class={cls('link', local.class)}
      data-color={local.color || 'primary'}
      data-size={local.size}
      data-underline={local.underline}
      {...(local.block ? { 'data-block': '' } : {})}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      data-disabled={local.disabled ? 'true' : undefined}
      target={local.external ? '_blank' : undefined}
      rel={local.external ? 'noreferrer' : undefined}
      aria-disabled={local.disabled || undefined}
      tabIndex={local.disabled ? -1 : undefined}
      {...others}
    >
      {local.children}
      <Show when={local.external && local.showAnchorIcon !== false}>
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
      </Show>
    </a>
  )
}
