import '@umstack/core/css/radio'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Orientation } from '@umstack/core'
import { splitProps, createContext, useContext, Show, type JSX } from 'solid-js'

interface RadioGroupContextValue {
  name?: string
  value?: string
  defaultValue?: string
  color?: SemanticColor
  size?: Size
  disabled?: boolean
  required?: boolean
  onChange?: (value: string) => void
}

const RadioGroupContext = createContext<RadioGroupContextValue>({})

export interface RadioGroupProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  name?: string
  value?: string
  defaultValue?: string
  color?: SemanticColor
  size?: Size
  orientation?: Orientation
  disabled?: boolean
  required?: boolean
  class?: string
  onChange?: (value: string) => void
  children?: JSX.Element
}

export function RadioGroup(props: RadioGroupProps) {
  const [local, others] = splitProps(props, [
    'name',
    'value',
    'defaultValue',
    'color',
    'size',
    'orientation',
    'disabled',
    'required',
    'class',
    'onChange',
    'children',
  ])

  return (
    <RadioGroupContext.Provider
      value={{
        get name() { return local.name },
        get value() { return local.value },
        get defaultValue() { return local.defaultValue },
        get color() { return local.color },
        get size() { return local.size },
        get disabled() { return local.disabled },
        get required() { return local.required },
        get onChange() { return local.onChange },
      }}
    >
      <div
        class={cls('radio-group', local.class)}
        role="radiogroup"
        data-orientation={local.orientation}
        data-disabled={local.disabled ? 'true' : undefined}
        {...others}
      >
        {local.children}
      </div>
    </RadioGroupContext.Provider>
  )
}

export interface RadioProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  value: string
  color?: SemanticColor
  size?: Size
  disabled?: boolean
  description?: string
  class?: string
  children?: JSX.Element
}

export function Radio(props: RadioProps) {
  const [local, others] = splitProps(props, [
    'value',
    'color',
    'size',
    'disabled',
    'description',
    'class',
    'children',
  ])

  const group = useContext(RadioGroupContext)

  const resolvedColor = () => local.color ?? group.color
  const resolvedSize = () => local.size ?? group.size
  const resolvedDisabled = () => Boolean(group.disabled || local.disabled)
  const resolvedRequired = () => Boolean(group.required)
  const resolvedName = () => group.name
  const resolvedChecked = () =>
    group.value !== undefined ? group.value === local.value : undefined
  const resolvedDefaultChecked = () =>
    resolvedChecked() === undefined && group.defaultValue !== undefined
      ? group.defaultValue === local.value
      : undefined

  return (
    <label
      class={cls('radio', local.class)}
      data-color={resolvedColor()}
      data-size={resolvedSize()}
    >
      <input
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-labelledby']}
        aria-describedby={props['aria-describedby']}
        class="radio-input"
        type="radio"
        name={resolvedName()}
        value={local.value}
        checked={resolvedChecked()}
        disabled={resolvedDisabled()}
        required={resolvedRequired()}
        onChange={() => group.onChange?.(local.value)}
      />
      <span class="radio-label-wrapper">
        <span class="radio-label">{local.children}</span>
        <Show when={local.description}>
          <span class="radio-description">{local.description}</span>
        </Show>
      </span>
    </label>
  )
}
