import { mergeAriaIds } from '@umstack/core'
import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/checkbox'
import { CheckboxGroup } from './checkbox-group.js'

export interface CheckboxSetup {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
}

export interface CheckboxProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  onValueChange?: (checked: boolean) => void
  class?: string
  children?: RemixNode
}

export function Checkbox(handle: Handle<CheckboxProps & { setup?: CheckboxSetup }>) {
  const setup = handle.props.setup ?? {}

  let { color, size, radius, lineThrough, disableAnimation } = setup
  const group = handle.context.get(CheckboxGroup)
  group?.addEventListener('change', () => handle.update(), { signal: handle.signal })
  let inputElement: HTMLInputElement | undefined

  return () => {
    const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    name,
    value,
    checked,
    defaultChecked,
    indeterminate,
    disabled,
    readOnly,
    required,
    onValueChange,
    class: className,
    children,
  } = handle.props

    const groupProps = group?.props
    const resolvedDisabled = disabled || groupProps?.disabled
    const resolvedReadOnly = readOnly || groupProps?.readOnly
    const resolvedChecked = group ? group.state.value.includes(value ?? 'on') : checked
    const resolvedDefault = group ? group.state.defaultValue.includes(value ?? 'on') : defaultChecked
    const groupRequired = groupProps?.required && !group?.state.value.length && groupProps.validationBehavior === 'native'
    const sync = () => {
      if (!inputElement) return
      inputElement.indeterminate = Boolean(indeterminate)
      inputElement.setCustomValidity(group?.state.nativeError ?? '')
      if (resolvedChecked !== undefined) inputElement.checked = resolvedChecked
    }
    handle.queueTask(sync)
    return (
    <label
      class={cls('checkbox', className)}
      data-color={color ?? groupProps?.color}
      data-size={size ?? groupProps?.size}
      data-radius={radius ?? groupProps?.radius}
      {...((lineThrough ?? groupProps?.lineThrough) && { 'data-line-through': '' })}
      {...((disableAnimation ?? groupProps?.disableAnimation) && { 'data-disable-animation': '' })}
    >
      <span class="checkbox-icon-wrapper">
        <input
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          class="checkbox-input"
          type="checkbox"
          name={groupProps?.name ?? name}
          value={value}
          checked={resolvedChecked}
          defaultChecked={resolvedDefault}
          disabled={resolvedDisabled}
          readOnly={resolvedReadOnly}
          required={!resolvedReadOnly && (required || groupRequired)}
          aria-checked={indeterminate ? 'mixed' : undefined}
          aria-readonly={resolvedReadOnly || undefined}
          aria-required={groupProps?.required && groupProps.validationBehavior === 'aria' || undefined}
          aria-invalid={group?.state.invalid || undefined}
          aria-describedby={mergeAriaIds(ariaDescribedby, group?.helperId)}
          mix={[
            ref((node: HTMLInputElement, signal) => {
              inputElement = node
              sync()
              signal.addEventListener('abort', () => { inputElement = undefined }, { once: true })
            }),
            on('click', event => { if (resolvedReadOnly) event.preventDefault() }),
            on('invalid', () => group?.reportInvalid()),
            on('change', event => {
              const input = event.currentTarget as HTMLInputElement
              if (resolvedDisabled || resolvedReadOnly) return
              const next = input.checked
              input.indeterminate = Boolean(indeterminate)
              group?.select(input.value, next)
              onValueChange?.(next)
              // A controlled checkbox waits for the next props, including when a parent declines a change.
              if (resolvedChecked !== undefined) input.checked = group ? group.state.value.includes(input.value) : resolvedChecked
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
}
