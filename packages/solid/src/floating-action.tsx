import { children, omit, Show } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { FloatingActionOptions } from '@umstack/core'
import { callHandler } from './events.js'
import '@umstack/core/css/floating-action'

function hasResolvedContent(value: unknown): boolean {
  if (value == null || value === false || value === '') return false
  if (Array.isArray(value)) return value.length > 0
  return true
}

export interface FloatingActionProps extends FloatingActionOptions, Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'disabled' | 'children' | 'onClick'> {
  icon?: JSX.Element
  children?: JSX.Element
  onClick?: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
}

export function FloatingAction(props: FloatingActionProps) {
  const rest = omit(props, 'label', 'extended', 'placement', 'color', 'size', 'disabled', 'icon', 'aria-label', 'class', 'children', 'onClick')
  const icon = children(() => props.icon ?? props.children)
  const handleClick: JSX.EventHandler<HTMLButtonElement, MouseEvent> = event => {
    if (props.disabled) return
    callHandler(props.onClick, event)
  }

  return (
    <button
      {...rest}
      type="button"
      class={['floating-action', props.class]}
      disabled={props.disabled}
      aria-label={props.extended ? undefined : (props['aria-label'] ?? props.label)}
      data-extended={props.extended ? '' : undefined}
      data-placement={props.placement}
      data-color={props.color}
      data-size={props.size}
      onClick={handleClick}
    >
      <Show when={hasResolvedContent(icon())}>
        <span class="floating-action-icon" aria-hidden="true">{icon()}</span>
      </Show>
      <Show when={props.extended}>
        <span class="floating-action-label">{props.label}</span>
      </Show>
    </button>
  )
}
