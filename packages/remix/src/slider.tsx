import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/slider'

export interface SliderSetup {
  color?: SemanticColor
  size?: Size
  showValue?: boolean
}

export interface SliderProps {
  id?: string
  name?: string
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  label?: RemixNode
  disabled?: boolean
  onValueChange?: (value: number) => void
  'aria-label'?: string
  'aria-labelledby'?: string
  class?: string
}

export function Slider(handle: Handle<SliderProps & { setup?: SliderSetup }>) {
  const setup = handle.props.setup ?? {}

  let { color = 'default', size = 'md', showValue } = setup

  let currentValue: number | undefined
  let initialValue: number | undefined
  let controlledValue: number | undefined
  let inputElement: HTMLInputElement | undefined

  return () => {
    const {
    id,
    name,
    value,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    label,
    disabled,
    onValueChange,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    class: className,
  } = handle.props

    controlledValue = value
    if (initialValue === undefined) initialValue = defaultValue ?? min
    if (value !== undefined) {
      currentValue = value
    } else if (currentValue === undefined) {
      currentValue = defaultValue ?? min
    }

    let resolvedValue = Math.min(max, Math.max(min, currentValue ?? min))
    let range = Math.max(max - min, 1)
    let pct = ((resolvedValue - min) / range) * 100
    const sync = () => {
      // Updating constraints can sanitize value against the previous min/max;
      // restore the final value after all native attributes have reconciled.
      if (inputElement) inputElement.value = String(resolvedValue)
    }
    handle.queueTask(sync)
    const inputId = id ?? `${handle.id}-input`

    return (
      <div
        class={cls('slider', className)}
        data-color={color}
        data-size={size}
        data-disabled={disabled ? 'true' : undefined}
      >
        {(label || showValue) && (
          <div class="slider-label-wrapper">
            {label && <label class="slider-label" htmlFor={inputId}>{label}</label>}
            {showValue && <span class="slider-value">{resolvedValue}</span>}
          </div>
        )}
        <input
          class="slider-input"
          type="range"
          id={inputId}
          name={name}
          value={resolvedValue}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          style={`--slider-percent: ${pct}%`}
          mix={[
            ref((node: HTMLInputElement, signal: AbortSignal) => {
              inputElement = node
              sync()
              node.form?.addEventListener('reset', event => {
                queueMicrotask(() => {
                  if (signal.aborted || event.defaultPrevented) return
                  currentValue = controlledValue ?? initialValue
                  handle.update()
                })
              }, { signal })
              signal.addEventListener('abort', () => { inputElement = undefined }, { once: true })
            }),
            on('input', event => {
              if (disabled) { sync(); return }
              const nextValue = Number((event.currentTarget as HTMLInputElement).value)
              if (value === undefined) currentValue = nextValue
              onValueChange?.(nextValue)
              if (value !== undefined) sync()
              handle.update()
            }),
          ]}
        />
      </div>
    )
  }
}
