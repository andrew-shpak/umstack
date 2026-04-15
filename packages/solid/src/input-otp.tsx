import '@umstack/core/css/input-otp'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { splitProps, createSignal, Index } from 'solid-js'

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
  const [local] = splitProps(props, [
    'value',
    'defaultValue',
    'length',
    'disabled',
    'readOnly',
    'color',
    'size',
    'class',
    'onChange',
  ])

  const length = () => local.length ?? 6
  const [internalValue, setInternalValue] = createSignal(local.defaultValue || '')
  const isControlled = () => local.value !== undefined
  const currentValue = () => (isControlled() ? local.value! : internalValue())

  let inputRefs: HTMLInputElement[] = []

  function updateValue(newValue: string) {
    if (!isControlled()) {
      setInternalValue(newValue)
    }
    local.onChange?.(newValue)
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
    const data = e.clipboardData?.getData('text') || ''
    const len = length()
    const digits = data.replace(/\D/g, '').slice(0, len)
    updateValue(digits)
    const focusIndex = Math.min(digits.length, len - 1)
    inputRefs[focusIndex]?.focus()
  }

  return (
    <div
      class={cls('input-otp', local.class)}
      role="group"
      aria-label="One-time password"
      data-color={local.color}
      data-size={local.size}
      data-disabled={local.disabled ? 'true' : undefined}
    >
      <Index each={Array.from({ length: length() })}>
        {(_, i) => (
          <input
            ref={(el) => {
              inputRefs[i] = el
            }}
            class="input-otp-cell"
            type="text"
            inputMode="numeric"
            maxLength={1}
            pattern="[0-9]"
            autocomplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${i + 1} of ${length()}`}
            value={currentValue()[i] || ''}
            disabled={local.disabled}
            readOnly={local.readOnly}
            onInput={(e) => onInput(i, e)}
            onKeyDown={(e) => onKeydown(i, e)}
            onPaste={onPaste}
            onFocus={(e) => e.target.select()}
          />
        )}
      </Index>
    </div>
  )
}
