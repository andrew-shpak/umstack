import '@umstack/core/css/switch'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { createEffect, createSignal, onCleanup, onMount, splitProps, Show, untrack, type JSX } from 'solid-js'
import { callHandler } from './events.js'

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
  const [local] = splitProps(props, [
    'color',
    'size',
    'disableAnimation',
    'id',
    'name',
    'value',
    'checked',
    'defaultChecked',
    'disabled',
    'readOnly',
    'required',
    'startContent',
    'endContent',
    'thumbIcon',
    'aria-label',
    'aria-labelledby',
    'aria-describedby',
    'class',
    'onChange',
    'children',
  ])

  const inputValue = () => local.value ?? 'on'
  const initialChecked = untrack(() => local.defaultChecked ?? false)
  const [selected, setSelected] = createSignal(initialChecked)
  const checked = () => local.checked ?? selected()
  let input: HTMLInputElement | undefined
  const sync = () => {
    if (!input) return
    input.defaultChecked = initialChecked
    input.checked = checked()
  }
  createEffect(sync)
  onMount(() => {
    const form = input?.form
    if (!form) return
    let active = true
    const reset = (event: Event) => queueMicrotask(() => {
      if (!active || event.defaultPrevented) return
      setSelected(initialChecked)
      sync()
    })
    form.addEventListener('reset', reset)
    onCleanup(() => { active = false; form.removeEventListener('reset', reset) })
  })
  const change: JSX.EventHandler<HTMLInputElement, Event> = event => {
    if (local.disabled || local.readOnly) { sync(); return }
    const next = event.currentTarget.checked
    if (local.checked === undefined) setSelected(next)
    callHandler(local.onChange, event)
    sync()
  }

  return (
    <label
      class={cls('switch', local.class)}
      data-color={local.color || 'primary'}
      data-size={local.size || 'md'}
      data-disabled={local.disabled ? 'true' : undefined}
      data-readonly={local.readOnly ? 'true' : undefined}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      <input
        ref={input}
        class="switch-input"
        type="checkbox"
        role="switch"
        id={local.id}
        name={local.name}
        value={inputValue()}
        checked={checked()}
        disabled={local.disabled}
        readonly={local.readOnly}
        aria-readonly={local.readOnly ? 'true' : undefined}
        aria-label={local['aria-label']}
        aria-labelledby={local['aria-labelledby']}
        aria-describedby={local['aria-describedby']}
        required={local.required && !local.readOnly}
        onClick={event => { if (local.readOnly) event.preventDefault() }}
        onChange={change}
      />
      <span class="switch-wrapper" aria-hidden="true">
        <Show when={local.startContent}>
          <span class="switch-start-content">{local.startContent}</span>
        </Show>
        <span class="switch-thumb">
          <Show when={local.thumbIcon}>
            <span class="switch-thumb-icon">{local.thumbIcon}</span>
          </Show>
        </span>
        <Show when={local.endContent}>
          <span class="switch-end-content">{local.endContent}</span>
        </Show>
      </span>
      <Show when={local.children}>
        <span class="switch-label">{local.children}</span>
      </Show>
    </label>
  )
}
