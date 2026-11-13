import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { ToggleVariant, SemanticColor, Size, Orientation } from '@umstack/core'
import '@umstack/core/css/toggle-button'

export interface ToggleButtonSetup {
  variant?: ToggleVariant
  color?: SemanticColor
  size?: Size
  iconOnly?: boolean
  disableAnimation?: boolean
}

export interface ToggleButtonProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  isSelected?: boolean
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function ToggleButton(handle: Handle<ToggleButtonProps & { setup?: ToggleButtonSetup }>) {
  const setup = handle.props.setup ?? {}

  let { variant = 'default', color = 'default', size = 'md', iconOnly, disableAnimation } = setup

  return () => {
    const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby, isSelected, disabled, class: className, children } = handle.props
    return (
    <button
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
      type="button"
      class={cls('toggle-btn', className)}
      aria-pressed={isSelected ? 'true' : 'false'}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-selected={isSelected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      {...(iconOnly && { 'data-icon-only': '' })}
      {...(disableAnimation && { 'data-disable-animation': '' })}
      disabled={disabled}
    >
      {children}
    </button>
  )
  }
}

export interface ToggleButtonGroupSetup {
  orientation?: Orientation
}

export interface ToggleButtonGroupProps {
  class?: string
  children?: RemixNode
}

export function ToggleButtonGroup(handle: Handle<ToggleButtonGroupProps & { setup?: ToggleButtonGroupSetup }>) {
  const setup = handle.props.setup ?? {}

  let { orientation = 'horizontal' } = setup

  return () => {
    const { class: className, children } = handle.props
    return (
    <div
      class={cls('toggle-btn-group', className)}
      role="group"
      data-orientation={orientation}
    >
      {children}
    </div>
  )
  }
}
