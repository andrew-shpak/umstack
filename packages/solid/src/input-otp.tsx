import '@umstack/core/css/input-otp'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { createSignal, For, untrack } from 'solid-js'

export interface InputOTPProps {
  value?: string
  defaultValue?: string
  length?: number
  disabled?: boolean
  readOnly?: boolean
  color?: SemanticColor
  size?: Size
  class?: string
  onChange?: (value: string) => void
}

export function InputOTP(props: InputOTPProps) {

  const length = () => props.length ?? 6
  const [internalValue, setInternalValue] = createSignal(untrack(() => props.defaultValue || ''))
  const isControlled = () => props.value !== undefined
  const currentValue = () => (isControlled() ? props.value! : internalValue())

  let inputRefs: HTMLInputElement[] = []

  function updateValue(newValue: string) {
    if (!isControlled()) {
      setInternalValue(newValue)
    }
    props.onChange?.(newValue)
  }

  function onInput(index: number, e: Event) {
    const target = e.target as HTMLInputElement
    const digit = target.value

    if (digit && !/^\d$/.test(digit)) {
      target.value = currentValue()[index] || ''
      return
    }

    const chars = currentValue().split('')
    const len = length()
    while (chars.length < len) chars.push('')
    chars[index] = digit
    updateValue(chars.join('').replace(/\s+$/, ''))

    if (digit && index < len - 1) {
      inputRefs[index + 1]?.focus()
    }
  }

  function onKeydown(index: number, e: KeyboardEvent) {
    const len = length()
    if (e.key === 'Backspace') {
      if (props.disabled || props.readOnly) return
      if (!currentValue()[index] && index > 0) {
        const chars = currentValue().split('')
        while (chars.length < len) chars.push('')
        chars[index - 1] = ''
        updateValue(chars.join('').replace(/\s+$/, ''))
        inputRefs[index - 1]?.focus()
        e.preventDefault()
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs[index - 1]?.focus()
    } else if (e.key === 'ArrowRight' && index < len - 1) {
      inputRefs[index + 1]?.focus()
    }
  }

  function onPaste(e: ClipboardEvent) {
    e.preventDefault()
    if (props.disabled || props.readOnly) return
    const data = e.clipboardData?.getData('text') || ''
    const len = length()
    const digits = data.replace(/\D/g, '').slice(0, len)
    // Pasted text without digits must not erase the code already entered.
    if (!digits) return
    updateValue(digits)
    const focusIndex = Math.min(digits.length, len - 1)
    inputRefs[focusIndex]?.focus()
  }

  return (
    <div
      class={cls('input-otp', props.class)}
      role="group"
      aria-label="One-time password"
      data-color={props.color}
      data-size={props.size}
      data-disabled={props.disabled ? 'true' : undefined}
    >
      <For each={Array.from({ length: length() })} keyed={false}>
        {(_, i) => (
          <input
            ref={(el) => {
              inputRefs[i] = el
            }}
            class="input-otp-cell"
            type="text"
            inputmode="numeric"
            maxlength={1}
            pattern="[0-9]"
            autocomplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${i + 1} of ${length()}`}
            value={currentValue()[i] || ''}
            disabled={props.disabled}
            readonly={props.readOnly}
            onInput={(e) => onInput(i, e)}
            onKeyDown={(e) => onKeydown(i, e)}
            onPaste={onPaste}
            onFocus={(e) => e.target.select()}
          />
        )}
      </For>
    </div>
  )
}
