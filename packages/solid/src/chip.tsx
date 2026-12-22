import '@umstack/core/css/chip'
import { cls, xIcon } from '@umstack/core'
import type { ChipVariant, SemanticColor, Size, Radius } from '@umstack/core'
import { omit, type ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

export interface ChipProps extends ParentProps {
  variant?: ChipVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
  onClose?: () => void
  avatar?: JSX.Element
  startContent?: JSX.Element
  endContent?: JSX.Element
  class?: string
}

export function Chip(props: ChipProps) {
  const others = omit(props,
    'variant', 'color', 'size', 'radius', 'disabled',
    'onClose', 'avatar', 'startContent', 'endContent',
    'class', 'children'
  )

  const isCloseable = () => !!props.onClose
  const isDot = () => props.variant === 'dot'

  return (
    <span
      class={cls('chip', props.class)}
      data-variant={props.variant}
      data-color={props.color}
      data-size={props.size}
      data-radius={props.radius}
      data-disabled={props.disabled ? 'true' : undefined}
      {...(isCloseable() ? { 'data-closeable': '' } : {})}
      {...others}
    >
      {isDot() && <span class="chip-dot" aria-hidden="true" />}
      {props.avatar && <span class="chip-avatar">{props.avatar}</span>}
      {props.startContent}
      <span class="chip-content">{props.children}</span>
      {props.endContent}
      {isCloseable() && (
        <button type="button" class="chip-close" aria-label="Close" disabled={props.disabled} onClick={props.onClose}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d={xIcon} />
          </svg>
        </button>
      )}
    </span>
  )
}
