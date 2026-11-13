import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SpinnerVariant, SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/spinner'

export interface SpinnerSetup {
  variant?: SpinnerVariant
  color?: SemanticColor
  size?: Size
  disableAnimation?: boolean
}

export interface SpinnerProps {
  label?: string
  class?: string
  mix?: MixValue<HTMLDivElement>
}

export function Spinner(handle: Handle<SpinnerProps & { setup?: SpinnerSetup }>) {
  const setup = handle.props.setup ?? {}

  let { variant = 'default', color, size, disableAnimation } = setup

  return () => {
    const { label, class: className, mix } = handle.props

    const barClass = variant === 'wave' ? 'spinner-wave-bar' : 'spinner-dot'

    return (
      <div
        class={cls('spinner', className)}
        role="status"
        aria-label={label || 'Loading'}
        data-variant={variant !== 'default' ? variant : undefined}
        data-color={color}
        data-size={size}
        {...(disableAnimation && { 'data-disable-animation': '' })}
        mix={mix}
      >
        {(variant === 'wave' || variant === 'dots') && (
          <>
            <span class={barClass} />
            <span class={barClass} />
            <span class={barClass} />
          </>
        )}
        {label && <span class="spinner-label">{label}</span>}
      </div>
    )
  }
}
