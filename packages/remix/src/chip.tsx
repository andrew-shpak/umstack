import { on } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type { ChipVariant, SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/chip'

export interface ChipSetup {
  variant?: ChipVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
}

export interface ChipProps {
  onClose?: () => void
  avatar?: RemixNode
  startContent?: RemixNode
  endContent?: RemixNode
  children?: RemixNode
  class?: string
}

export function Chip(handle: Handle<ChipProps & { setup?: ChipSetup }>) {
  const setup = handle.props.setup ?? {}

  const { variant, color, size, radius, disabled } = setup

  let currentOnClose: ChipProps['onClose']

  function handleClose() {
    if (disabled) return
    currentOnClose?.()
  }

  return () => {
    const {
    onClose,
    avatar,
    startContent,
    endContent,
    children,
    class: className,
  } = handle.props

    currentOnClose = onClose
    const isCloseable = !!onClose
    const isDot = variant === 'dot'

    return (
      <span
        class={cls('chip', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        data-disabled={disabled ? 'true' : undefined}
        {...(isCloseable ? { 'data-closeable': '' } : {})}
      >
        {isDot && <span class="chip-dot" />}
        {avatar && <span class="chip-avatar">{avatar}</span>}
        {startContent}
        <span class="chip-content">{children}</span>
        {endContent}
        {isCloseable && (
          <button
            type="button"
            class="chip-close"
            disabled={disabled || undefined}
            aria-label="Close"
            mix={[on('click', handleClose)]}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d={xIcon} />
            </svg>
          </button>
        )}
      </span>
    )
  }
}
