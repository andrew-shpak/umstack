import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Orientation } from '@umstack/core'
import '@umstack/core/css/radio'

class RadioGroupContext extends EventTarget {
  props: RadioGroupProps = {}
  color: SemanticColor | undefined
  size: Size | undefined
  value: string | undefined
  inputs = new Set<HTMLInputElement>()
  select: (value: string) => void = () => {}

  sync() {
    // Clear the previous native selection before restoring the group value.
    for (const input of this.inputs) input.checked = false
    for (const input of this.inputs) input.checked = input.value === this.value
  }
}

export interface RadioGroupSetup {
  color?: SemanticColor
  size?: Size
  orientation?: Orientation
}

export interface RadioGroupProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  name?: string
  value?: string
  defaultValue?: string
  disabled?: boolean
  required?: boolean
  onValueChange?: (value: string) => void
  class?: string
  children?: RemixNode
}

export function RadioGroup(handle: Handle<RadioGroupProps & { setup?: RadioGroupSetup }, RadioGroupContext>) {
  const setup = handle.props.setup ?? {}

  let { color, size, orientation } = setup
  const context = new RadioGroupContext()
  let initialized = false
  let selectedValue: string | undefined
  let initialValue: string | undefined
  handle.context.set(context)
  context.color = color
  context.size = size
  context.select = value => {
    if (context.props.disabled) return
    if (context.props.value === undefined) selectedValue = value
    context.props.onValueChange?.(value)
    context.value = context.props.value ?? selectedValue
    context.sync()
    handle.update()
  }

  return () => {
    const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    name,
    value,
    defaultValue,
    disabled,
    required,
    onValueChange,
    class: className,
    children,
  } = handle.props

    context.props = {
      name,
      value,
      defaultValue,
      disabled,
      required,
      onValueChange,
    }
    if (!initialized) {
      selectedValue = defaultValue
      initialValue = defaultValue
      initialized = true
    }
    context.value = value ?? selectedValue
    handle.queueTask(() => {
      context.dispatchEvent(new Event('change'))
      context.sync()
    })

    return (
      <div
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        class={cls('radio-group', className)}
        role="radiogroup"
        data-orientation={orientation}
        data-disabled={disabled ? 'true' : undefined}
        aria-orientation={orientation === 'horizontal' ? 'horizontal' : 'vertical'}
        aria-disabled={disabled ? 'true' : undefined}
        aria-required={required ? 'true' : undefined}
        mix={[ref((node: HTMLDivElement, signal) => {
          node.closest('form')?.addEventListener('reset', event => {
            queueMicrotask(() => {
              if (signal.aborted || event.defaultPrevented) return
              selectedValue = initialValue
              context.value = context.props.value ?? selectedValue
              context.sync()
              handle.update()
            })
          }, { signal })
        })]}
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
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  value?: string
  description?: string
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function Radio(handle: Handle<RadioProps & { setup?: RadioSetup }>) {
  const setup = handle.props.setup ?? {}

  let group = handle.context.get(RadioGroup)
  let { color, size } = setup
  group?.addEventListener('change', () => handle.update(), { signal: handle.signal })

  return () => {
    const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    value,
    description,
    disabled,
    class: className,
    children,
  } = handle.props

    let resolvedName = group?.props.name
    let resolvedColor = color ?? group?.color
    let resolvedSize = size ?? group?.size
    let resolvedDisabled = Boolean(group?.props.disabled || disabled)
    let resolvedRequired = Boolean(group?.props.required)
    let resolvedChecked =
      group?.value !== undefined && value !== undefined ? group.value === value : undefined
    let resolvedDefaultChecked =
      group?.props.defaultValue !== undefined && value !== undefined
        ? group.props.defaultValue === value
        : undefined

    return (
      <label
        class={cls('radio', className)}
        data-color={resolvedColor}
        data-size={resolvedSize}
      >
        <input
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          class="radio-input"
          type="radio"
          name={resolvedName}
          value={value}
          checked={resolvedChecked}
          defaultChecked={resolvedDefaultChecked}
          disabled={resolvedDisabled}
          required={resolvedRequired}
          mix={[
            ref((node: HTMLInputElement, signal) => {
              group?.inputs.add(node)
              group?.sync()
              signal.addEventListener('abort', () => group?.inputs.delete(node), { once: true })
            }),
            on('change', event => {
              if (resolvedDisabled) return
              const input = event.currentTarget as HTMLInputElement
              if (input.checked) group?.select(input.value)
            }),
          ]}
        />
        <span class="radio-label-wrapper">
          <span class="radio-label">{children}</span>
          {description && <span class="radio-description">{description}</span>}
        </span>
      </label>
    )
  }
}
