import '@umstack/core/css/link'
import { cls } from '@umstack/core'
import type { LinkColor, LinkUnderline, Size } from '@umstack/core'
import { omit, Show, type ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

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
  const others = omit(props,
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
    'children'
  )

  return (
    <a
      href={props.disabled ? undefined : props.href}
      class={cls('link', props.class)}
      data-color={props.color || 'primary'}
      data-size={props.size}
      data-underline={props.underline}
      {...(props.block ? { 'data-block': '' } : {})}
      {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
      data-disabled={props.disabled ? 'true' : undefined}
      target={props.external ? '_blank' : undefined}
      rel={props.external ? 'noreferrer' : undefined}
      aria-disabled={props.disabled ? 'true' : undefined}
      tabindex={props.disabled ? -1 : undefined}
      {...others}
    >
      {props.children}
      <Show when={props.external && props.showAnchorIcon !== false}>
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
