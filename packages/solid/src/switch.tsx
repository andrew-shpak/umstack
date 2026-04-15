import '@umstack/core/css/switch'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { splitProps, Show, type JSX } from 'solid-js'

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
  class?: string
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>
  children?: JSX.Element
}

export function Switch(props: SwitchProps) {
  const [local, others] = splitProps(props, [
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
    'class',
    'onChange',
    'children',
  ])

  const inputValue = () => local.value ?? 'on'
  const inputName = () => local.readOnly ? undefined : local.name

  return (
    <label
      class={cls('switch', local.class)}
      data-color={local.color || 'primary'}
      data-size={local.size || 'md'}
      data-disabled={local.disabled ? 'true' : undefined}
      data-readonly={local.readOnly ? 'true' : undefined}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      <Show when={local.readOnly && (local.checked ?? local.defaultChecked)}>
        <input type="hidden" name={local.name} value={inputValue()} />
      </Show>
      <input
        class="switch-input"
        type="checkbox"
        role="switch"
        id={local.id}
        name={inputName()}
        value={inputValue()}
        checked={local.checked}
        disabled={local.disabled || local.readOnly}
        aria-readonly={local.readOnly ? 'true' : undefined}
        aria-label={local['aria-label']}
        aria-labelledby={local['aria-labelledby']}
        required={local.required}
        onChange={local.onChange}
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
