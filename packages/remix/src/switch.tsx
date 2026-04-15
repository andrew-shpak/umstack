import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/switch'

export interface SwitchSetup {
  color?: SemanticColor
  size?: Size
  disableAnimation?: boolean
}

export interface SwitchProps {
  id?: string
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  startContent?: RemixNode
  endContent?: RemixNode
  thumbIcon?: RemixNode
  'aria-label'?: string
  'aria-labelledby'?: string
  class?: string
  children?: RemixNode
}

export function Switch(handle: Handle, setup: SwitchSetup = {}) {
  let { color = 'primary', size = 'md', disableAnimation } = setup

  return ({
    id,
    name,
    value,
    checked,
    defaultChecked,
    disabled,
    readOnly,
    required,
    startContent,
    endContent,
    thumbIcon,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    class: className,
    children,
  }: SwitchProps) => {
    let isSelected = checked ?? defaultChecked ?? false
    let inputName = readOnly ? undefined : name
    let inputValue = value ?? 'on'

    return (
      <label
        class={cls('switch', className)}
        data-color={color}
        data-size={size}
        data-disabled={disabled ? 'true' : undefined}
        data-readonly={readOnly ? 'true' : undefined}
        {...(disableAnimation && { 'data-disable-animation': '' })}
      >
        {readOnly && isSelected && <input type="hidden" name={name} value={inputValue} />}
        <input
          class="switch-input"
          type="checkbox"
          role="switch"
          id={id}
          name={inputName}
          value={inputValue}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled || readOnly}
          aria-readonly={readOnly ? 'true' : undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          required={required}
        />
        <span class="switch-wrapper" aria-hidden="true">
          {startContent && <span class="switch-start-content">{startContent}</span>}
          <span class="switch-thumb">
            {thumbIcon && <span class="switch-thumb-icon">{thumbIcon}</span>}
          </span>
          {endContent && <span class="switch-end-content">{endContent}</span>}
        </span>
        {children && <span class="switch-label">{children}</span>}
      </label>
    )
  }
}
