import '@umstack/core/css/toggle-button'
import { cls } from '@umstack/core'
import type { ToggleVariant, SemanticColor, Size, Orientation } from '@umstack/core'
import { splitProps, type JSX, type ParentProps } from 'solid-js'

export interface ToggleButtonProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: ToggleVariant
  color?: SemanticColor
  size?: Size
  isSelected?: boolean
  iconOnly?: boolean
  disabled?: boolean
  disableAnimation?: boolean
  class?: string
  onClick?: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
}

export function ToggleButton(props: ToggleButtonProps) {
  const [local, others] = splitProps(props, [
    'variant',
    'color',
    'size',
    'isSelected',
    'iconOnly',
    'disabled',
    'disableAnimation',
    'class',
    'onClick',
    'children',
  ])

  return (
    <button
      {...others}
      type="button"
      class={cls('toggle-btn', local.class)}
      aria-pressed={local.isSelected ? 'true' : 'false'}
      data-variant={local.variant || 'default'}
      data-color={local.color || 'default'}
      data-size={local.size || 'md'}
      data-selected={local.isSelected ? 'true' : undefined}
      data-disabled={local.disabled ? 'true' : undefined}
      {...(local.iconOnly ? { 'data-icon-only': '' } : {})}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      disabled={local.disabled}
      onClick={local.onClick}
    >
      {local.children}
    </button>
  )
}

export interface ToggleButtonGroupProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  orientation?: Orientation
  class?: string
}

export function ToggleButtonGroup(props: ToggleButtonGroupProps) {
  const [local, others] = splitProps(props, ['orientation', 'class', 'children'])

  return (
    <div
      {...others}
      class={cls('toggle-btn-group', local.class)}
      role="group"
      data-orientation={local.orientation || 'horizontal'}
    >
      {local.children}
    </div>
  )
}
