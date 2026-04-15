import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/slider'
import { ref } from '@remix-run/component'

export interface SliderSetup {
  color?: SemanticColor
  size?: Size
  showValue?: boolean
}

export interface SliderProps {
  name?: string
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  label?: RemixNode
  disabled?: boolean
  class?: string
}

export function Slider(handle: Handle, setup: SliderSetup = {}) {
  let { color = 'default', size = 'md', showValue } = setup

  let currentValue: number | undefined
  let currentOnChange: ((value: number) => void) | undefined

  return ({
    name,
    value,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    label,
    disabled,
    class: className,
  }: SliderProps) => {
    if (value !== undefined) {
      currentValue = value
    } else if (currentValue === undefined) {
      currentValue = defaultValue ?? min
    }

    let resolvedValue = Math.min(max, Math.max(min, currentValue ?? min))
    let range = Math.max(max - min, 1)
    let pct = ((resolvedValue - min) / range) * 100

    return (
      <div
        class={cls('slider', className)}
        data-color={color}
        data-size={size}
        data-disabled={disabled ? 'true' : undefined}
      >
        {(label || showValue) && (
          <div class="slider-label-wrapper">
            {label && <label class="slider-label">{label}</label>}
            {showValue && <span class="slider-value">{resolvedValue}</span>}
          </div>
        )}
        <input
          class="slider-input"
          type="range"
          name={name}
          value={resolvedValue}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          style={`--slider-percent: ${pct}%`}
          mix={[
            ref((node: HTMLInputElement, signal: AbortSignal) => {
              node.addEventListener(
                'input',
                async (event) => {
                  let nextValue = Number((event.currentTarget as HTMLInputElement).value)
                  currentValue = nextValue
                  await handle.update()
                },
                { signal },
              )
            }),
          ]}
        />
      </div>
    )
  }
}
