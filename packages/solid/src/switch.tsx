import '@umstack/core/css/switch'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { createEffect, createSignal, onSettled, Show, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { callHandler } from './events.js'
import { observeFormReset } from './form-reset.js'

export interface SwitchProps {
  color?: SemanticColor
  size?: Size
  disableAnimation?: boolean
  id?: string
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  startContent?: JSX.Element
  endContent?: JSX.Element
  thumbIcon?: JSX.Element
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  class?: string
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>
  children?: JSX.Element
}

export function Switch(props: SwitchProps) {

  const inputValue = () => props.value ?? 'on'
  const initialChecked = untrack(() => props.defaultChecked ?? false)
  const [selected, setSelected] = createSignal(initialChecked)
  const checked = () => props.checked ?? selected()
  let input: HTMLInputElement | undefined
  const sync = (accepted: boolean) => {
    if (!input) return
    input.defaultChecked = initialChecked
    input.checked = accepted
  }
  createEffect(checked, sync)
  onSettled(() => {
    const form = input?.form
    if (!form) return
    return observeFormReset(form, () => {
      setSelected(initialChecked)
      sync(props.checked ?? initialChecked)
    })
  })
  const change: JSX.EventHandler<HTMLInputElement, Event> = event => {
    if (props.disabled || props.readOnly) { sync(checked()); return }
    const next = event.currentTarget.checked
    if (props.checked === undefined) setSelected(next)
    callHandler(props.onChange, event)
    sync(props.checked ?? next)
  }

  return (
    <label
      class={cls('switch', props.class)}
      data-color={props.color || 'primary'}
      data-size={props.size || 'md'}
      data-disabled={props.disabled ? 'true' : undefined}
      data-readonly={props.readOnly ? 'true' : undefined}
      {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      <input
        ref={input}
        class="switch-input"
        type="checkbox"
        role="switch"
        id={props.id}
        name={props.name}
        value={inputValue()}
        disabled={props.disabled}
        readonly={props.readOnly}
        aria-readonly={props.readOnly ? 'true' : undefined}
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-labelledby']}
        aria-describedby={props['aria-describedby']}
        required={props.required && !props.readOnly}
        onClick={event => { if (props.readOnly) event.preventDefault() }}
        onChange={change}
      />
      <span class="switch-wrapper" aria-hidden="true">
        <Show when={props.startContent}>
          <span class="switch-start-content">{props.startContent}</span>
        </Show>
        <span class="switch-thumb">
          <Show when={props.thumbIcon}>
            <span class="switch-thumb-icon">{props.thumbIcon}</span>
          </Show>
        </span>
        <Show when={props.endContent}>
          <span class="switch-end-content">{props.endContent}</span>
        </Show>
      </span>
      <Show when={props.children}>
        <span class="switch-label">{props.children}</span>
      </Show>
    </label>
  )
}
