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
  isSelected?: boolean
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function ToggleButton(handle: Handle, setup: ToggleButtonSetup = {}) {
  let { variant = 'default', color = 'default', size = 'md', iconOnly, disableAnimation } = setup

  return ({ isSelected, disabled, class: className, children }: ToggleButtonProps) => (
    <button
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

export interface ToggleButtonGroupSetup {
  orientation?: Orientation
}

export interface ToggleButtonGroupProps {
  class?: string
  children?: RemixNode
}

export function ToggleButtonGroup(handle: Handle, setup: ToggleButtonGroupSetup = {}) {
  let { orientation = 'horizontal' } = setup

  return ({ class: className, children }: ToggleButtonGroupProps) => (
    <div
      class={cls('toggle-btn-group', className)}
      role="group"
      data-orientation={orientation}
    >
      {children}
    </div>
  )
}
