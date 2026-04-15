import '@umstack/core/css/chip'
import { cls, xIcon } from '@umstack/core'
import type { ChipVariant, SemanticColor, Size, Radius } from '@umstack/core'
import { splitProps, type JSX, type ParentProps } from 'solid-js'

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
  const [local, others] = splitProps(props, [
    'variant', 'color', 'size', 'radius', 'disabled',
    'onClose', 'avatar', 'startContent', 'endContent',
    'class', 'children',
  ])

  const isCloseable = () => !!local.onClose
  const isDot = () => local.variant === 'dot'

  return (
    <span
      class={cls('chip', local.class)}
      data-variant={local.variant}
      data-color={local.color}
      data-size={local.size}
      data-radius={local.radius}
      data-disabled={local.disabled ? 'true' : undefined}
      {...(isCloseable() ? { 'data-closeable': '' } : {})}
      {...others}
    >
      {isDot() && <span class="chip-dot" />}
      {local.avatar && <span class="chip-avatar">{local.avatar}</span>}
      {local.startContent}
      <span class="chip-content">{local.children}</span>
      {local.endContent}
      {isCloseable() && (
        <button type="button" class="chip-close" aria-label="Close" onClick={local.onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d={xIcon} />
          </svg>
        </button>
      )}
    </span>
  )
}
