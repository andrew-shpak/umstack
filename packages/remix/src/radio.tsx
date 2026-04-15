import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Orientation } from '@umstack/core'
import '@umstack/core/css/radio'

interface RadioGroupContext {
  name?: string
  value?: string
  defaultValue?: string
  color?: SemanticColor
  size?: Size
  disabled?: boolean
  required?: boolean
}

export interface RadioGroupSetup {
  color?: SemanticColor
  size?: Size
  orientation?: Orientation
}

export interface RadioGroupProps {
  name?: string
  value?: string
  defaultValue?: string
  disabled?: boolean
  required?: boolean
  class?: string
  children?: RemixNode
}

export function RadioGroup(handle: Handle<RadioGroupContext>, setup: RadioGroupSetup = {}) {
  let { color, size, orientation } = setup

  return ({
    name,
    value,
    defaultValue,
    disabled,
    required,
    class: className,
    children,
  }: RadioGroupProps) => {
    handle.context.set({
      name,
      value,
      defaultValue,
      color,
      size,
      disabled,
      required,
    } satisfies RadioGroupContext)

    return (
      <div
        class={cls('radio-group', className)}
        role="radiogroup"
        data-orientation={orientation}
        data-disabled={disabled ? 'true' : undefined}
      >
        {children}
      </div>
    )
  }
}

export interface RadioSetup {
  color?: SemanticColor
  size?: Size
}

export interface RadioProps {
  value?: string
  description?: string
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function Radio(handle: Handle, setup: RadioSetup = {}) {
  let group = handle.context.get(RadioGroup)
  let { color, size } = setup

  return ({
    value,
    description,
    disabled,
    class: className,
    children,
  }: RadioProps) => {
    let resolvedName = group?.name
    let resolvedColor = color ?? group?.color
    let resolvedSize = size ?? group?.size
    let resolvedDisabled = Boolean(group?.disabled || disabled)
    let resolvedRequired = Boolean(group?.required)
    let resolvedChecked =
      group?.value !== undefined && value !== undefined ? group.value === value : undefined
    let resolvedDefaultChecked =
      resolvedChecked === undefined && group?.defaultValue !== undefined && value !== undefined
        ? group.defaultValue === value
        : undefined

    return (
      <label
        class={cls('radio', className)}
        data-color={resolvedColor}
        data-size={resolvedSize}
      >
        <input
          class="radio-input"
          type="radio"
          name={resolvedName}
          value={value}
          checked={resolvedChecked}
          defaultChecked={resolvedDefaultChecked}
          disabled={resolvedDisabled}
          required={resolvedRequired}
        />
        <span class="radio-label-wrapper">
          <span class="radio-label">{children}</span>
          {description && <span class="radio-description">{description}</span>}
        </span>
      </label>
    )
  }
}
