import '@umstack/core/css/checkbox'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { splitProps, Show, type JSX } from 'solid-js'

export interface CheckboxProps {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  class?: string
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>
  children?: JSX.Element
}

export function Checkbox(props: CheckboxProps) {
  const [local, others] = splitProps(props, [
    'color',
    'size',
    'radius',
    'lineThrough',
    'disableAnimation',
    'name',
    'value',
    'checked',
    'defaultChecked',
    'indeterminate',
    'disabled',
    'readOnly',
    'required',
    'class',
    'onChange',
    'children',
  ])

  return (
    <label
      class={cls('checkbox', local.class)}
      data-color={local.color}
      data-size={local.size}
      data-radius={local.radius}
      {...(local.lineThrough ? { 'data-line-through': '' } : {})}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      <span class="checkbox-icon-wrapper">
        <input
          ref={(el) => {
            if (el) el.indeterminate = Boolean(local.indeterminate)
          }}
          class="checkbox-input"
          type="checkbox"
          name={local.name}
          value={local.value}
          checked={local.checked}
          disabled={local.disabled}
          readonly={local.readOnly}
          required={local.required}
          aria-checked={local.indeterminate ? 'mixed' : undefined}
          onChange={local.onChange}
        />
        <span class="checkbox-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <polyline points="4 12 10 18 20 6" />
          </svg>
        </span>
      </span>
      <Show when={local.children}>
        <span class="checkbox-label">{local.children}</span>
      </Show>
    </label>
  )
}
