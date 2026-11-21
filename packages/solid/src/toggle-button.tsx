import '@umstack/core/css/toggle-button'
import { cls } from '@umstack/core'
import type { ToggleVariant, SemanticColor, Size, Orientation } from '@umstack/core'
import { omit, type ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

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
  const others = omit(props,
    'variant',
    'color',
    'size',
    'isSelected',
    'iconOnly',
    'disabled',
    'disableAnimation',
    'class',
    'onClick',
    'children'
  )

  return (
    <button
      {...others}
      type="button"
      class={cls('toggle-btn', props.class)}
      aria-pressed={props.isSelected ? 'true' : 'false'}
      data-variant={props.variant || 'default'}
      data-color={props.color || 'default'}
      data-size={props.size || 'md'}
      data-selected={props.isSelected ? 'true' : undefined}
      data-disabled={props.disabled ? 'true' : undefined}
      {...(props.iconOnly ? { 'data-icon-only': '' } : {})}
      {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
      disabled={props.disabled}
      onClick={props.onClick}
    >
      {props.children}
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
  const others = omit(props, 'orientation', 'class', 'children')

  return (
    <div
      {...others}
      class={cls('toggle-btn-group', props.class)}
      role="group"
      data-orientation={props.orientation || 'horizontal'}
    >
      {props.children}
    </div>
  )
}
