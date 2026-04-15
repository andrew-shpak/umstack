import '@umstack/core/css/spinner'
import { cls } from '@umstack/core'
import type { SpinnerVariant, SemanticColor, Size } from '@umstack/core'
import { splitProps, Show, For } from 'solid-js'

export interface SpinnerProps {
  variant?: SpinnerVariant
  color?: SemanticColor
  size?: Size
  label?: string
  disableAnimation?: boolean
  class?: string
}

export function Spinner(props: SpinnerProps) {
  const [local, others] = splitProps(props, [
    'variant',
    'color',
    'size',
    'label',
    'disableAnimation',
    'class',
  ])

  const variant = () => local.variant || 'default'
  const barClass = () => variant() === 'wave' ? 'spinner-wave-bar' : 'spinner-dot'

  return (
    <div
      class={cls('spinner', local.class)}
      role="status"
      aria-label={local.label || 'Loading'}
      data-variant={variant() !== 'default' ? variant() : undefined}
      data-color={local.color}
      data-size={local.size}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      {...others}
    >
      <Show when={variant() === 'wave' || variant() === 'dots'}>
        <span class={barClass()} />
        <span class={barClass()} />
        <span class={barClass()} />
      </Show>
      <Show when={local.label}>
        <span class="spinner-label">{local.label}</span>
      </Show>
    </div>
  )
}
