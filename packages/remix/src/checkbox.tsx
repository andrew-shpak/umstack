import { ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/checkbox'

export interface CheckboxSetup {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
}

export interface CheckboxProps {
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  class?: string
  children?: RemixNode
}

export function Checkbox(handle: Handle, setup: CheckboxSetup = {}) {
  let { color, size, radius, lineThrough, disableAnimation } = setup

  return ({
    name,
    value,
    checked,
    defaultChecked,
    indeterminate,
    disabled,
    readOnly,
    required,
    class: className,
    children,
  }: CheckboxProps) => (
    <label
      class={cls('checkbox', className)}
      data-color={color}
      data-size={size}
      data-radius={radius}
      {...(lineThrough && { 'data-line-through': '' })}
      {...(disableAnimation && { 'data-disable-animation': '' })}
    >
      <span class="checkbox-icon-wrapper">
        <input
          class="checkbox-input"
          type="checkbox"
          name={name}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-checked={indeterminate ? 'mixed' : undefined}
          mix={[
            ref((node: HTMLInputElement) => {
              node.indeterminate = Boolean(indeterminate)
            }),
          ]}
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
      {children && <span class="checkbox-label">{children}</span>}
    </label>
  )
}
