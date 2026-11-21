import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/slider'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { createUniqueId, omit, Show, createSignal, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'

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
  const others = omit(props, 'aria-label', 'aria-labelledby', 'aria-describedby',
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
    'onChange'
  )

  const min = () => props.min ?? 0
  const max = () => props.max ?? 100
  const step = () => props.step ?? 1

  const [uncontrolledValue, setUncontrolledValue] = createSignal(untrack(() => props.defaultValue ?? min()))
  const isControlled = () => props.value !== undefined
  const currentValue = () => isControlled() ? props.value! : uncontrolledValue()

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
    props.onChange?.(val)
  }

  return (
    <div
      class={cls('slider', props.class)}
      data-color={props.color || 'default'}
      data-size={props.size || 'md'}
      data-disabled={props.disabled ? 'true' : undefined}
    >
      <Show when={props.label || props.showValue}>
        <div class="slider-label-wrapper">
          <Show when={props.label}>
            <label for={fieldId} class="slider-label">{props.label}</label>
          </Show>
          <Show when={props.showValue}>
            <span class="slider-value">{resolvedValue()}</span>
          </Show>
        </div>
      </Show>
      <input
        id={fieldId}
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-labelledby']}
        aria-describedby={mergeAriaIds(props['aria-describedby'])}
        class="slider-input"
        type="range"
        name={props.name}
        value={resolvedValue()}
        min={min()}
        max={max()}
        step={step()}
        disabled={props.disabled}
        style={{ '--slider-percent': `${pct()}%` }}
        onInput={handleInput}
      />
    </div>
  )
}
