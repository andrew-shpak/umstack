import { on } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { FloatingActionOptions } from '@umstack/core'
import '@umstack/core/css/floating-action'

export interface FloatingActionProps extends FloatingActionOptions {
  icon?: RemixNode
  onClick?: (event: MouseEvent) => void
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLButtonElement>
}

export function FloatingAction(handle: Handle<FloatingActionProps>) {
  const handleClick = on<HTMLButtonElement, 'click'>('click', event => {
    if (handle.signal.aborted || handle.props.disabled) return
    handle.props.onClick?.(event)
  })

  return () => {
    const props = handle.props
    const icon = props.icon ?? props.children
    const mix = props.mix
      ? (Array.isArray(props.mix) ? [...props.mix, handleClick] : [props.mix, handleClick])
      : handleClick

    return (
      <button
        type="button"
        class={cls('floating-action', props.class)}
        disabled={props.disabled || undefined}
        aria-label={props.extended ? undefined : props.label}
        data-extended={props.extended ? '' : undefined}
        data-placement={props.placement}
        data-color={props.color}
        data-size={props.size}
        mix={mix}
      >
        {icon != null && <span class="floating-action-icon" aria-hidden="true">{icon}</span>}
        {props.extended && <span class="floating-action-label">{props.label}</span>}
      </button>
    )
  }
}
