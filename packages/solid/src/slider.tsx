import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/slider'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { createUniqueId, splitProps, Show, createSignal, type JSX } from 'solid-js'

export interface SliderProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  color?: SemanticColor
  size?: Size
  min?: number
  max?: number
  step?: number
  value?: number
  defaultValue?: number
  label?: string
  showValue?: boolean
  disabled?: boolean
  name?: string
  class?: string
  onChange?: (value: number) => void
}

export function Slider(props: SliderProps) {
  const fieldId = createUniqueId()
  const [local, others] = splitProps(props, ['aria-label', 'aria-labelledby', 'aria-describedby',
    'color',
    'size',
    'min',
    'max',
    'step',
    'value',
    'defaultValue',
    'label',
    'showValue',
    'disabled',
    'name',
    'class',
    'onChange',
  ])

  const min = () => local.min ?? 0
  const max = () => local.max ?? 100
  const step = () => local.step ?? 1

  const [uncontrolledValue, setUncontrolledValue] = createSignal(local.defaultValue ?? min())
  const isControlled = () => local.value !== undefined
  const currentValue = () => isControlled() ? local.value! : uncontrolledValue()

  const resolvedValue = () => Math.min(max(), Math.max(min(), currentValue()))
  const pct = () => {
    const range = Math.max(max() - min(), 1)
    return ((resolvedValue() - min()) / range) * 100
  }

  const handleInput: JSX.EventHandlerUnion<HTMLInputElement, InputEvent> = (e) => {
    const val = Number((e.target as HTMLInputElement).value)
    if (!isControlled()) {
      setUncontrolledValue(val)
    }
    local.onChange?.(val)
  }

  return (
    <div
      class={cls('slider', local.class)}
      data-color={local.color || 'default'}
      data-size={local.size || 'md'}
      data-disabled={local.disabled ? 'true' : undefined}
    >
      <Show when={local.label || local.showValue}>
        <div class="slider-label-wrapper">
          <Show when={local.label}>
            <label for={fieldId} class="slider-label">{local.label}</label>
          </Show>
          <Show when={local.showValue}>
            <span class="slider-value">{resolvedValue()}</span>
          </Show>
        </div>
      </Show>
      <input
        id={fieldId}
        aria-label={local['aria-label']}
        aria-labelledby={local['aria-labelledby']}
        aria-describedby={mergeAriaIds(local['aria-describedby'])}
        class="slider-input"
        type="range"
        name={local.name}
        value={resolvedValue()}
        min={min()}
        max={max()}
        step={step()}
        disabled={local.disabled}
        style={{ '--slider-percent': `${pct()}%` }}
        onInput={handleInput}
      />
    </div>
  )
}
