import { ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/input-otp'

export interface InputOTPSetup {
  color?: SemanticColor
  size?: Size
}

export interface InputOTPProps {
  value?: string
  defaultValue?: string
  length?: number
  disabled?: boolean
  readOnly?: boolean
  class?: string
}

export function InputOTP(handle: Handle, setup: InputOTPSetup = {}) {
  let { color, size } = setup

  return ({
    value: controlledValue,
    defaultValue = '',
    length = 6,
    disabled,
    readOnly,
    class: className,
  }: InputOTPProps) => {
    let inputRefs: HTMLInputElement[] = []
    let currentValue = controlledValue ?? defaultValue

    function emitChange(newValue: string) {
      // In Remix, value changes propagate through the handle
      currentValue = newValue
    }

    return (
      <div
        class={cls('input-otp', className)}
        role="group"
        aria-label="One-time password"
        data-color={color}
        data-size={size}
        data-disabled={disabled ? 'true' : undefined}
      >
        {Array.from({ length }, (_, i) => (
          <input
            class="input-otp-cell"
            type="text"
            inputMode="numeric"
            maxLength={1}
            pattern="[0-9]"
            autocomplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${i + 1} of ${length}`}
            value={currentValue[i] || ''}
            disabled={disabled}
            readOnly={readOnly}
            mix={[
              ref((node: HTMLInputElement) => {
                inputRefs[i] = node

                node.addEventListener('input', () => {
                  const digit = node.value
                  if (digit && !/^\d$/.test(digit)) {
                    node.value = currentValue[i] || ''
                    return
                  }
                  const chars = currentValue.split('')
                  while (chars.length < length) chars.push('')
                  chars[i] = digit
                  emitChange(chars.join('').replace(/\s+$/, ''))
                  if (digit && i < length - 1) {
                    inputRefs[i + 1]?.focus()
                  }
                })

                node.addEventListener('keydown', (e: KeyboardEvent) => {
                  if (e.key === 'Backspace') {
                    if (!currentValue[i] && i > 0) {
                      const chars = currentValue.split('')
                      while (chars.length < length) chars.push('')
                      chars[i - 1] = ''
                      emitChange(chars.join('').replace(/\s+$/, ''))
                      inputRefs[i - 1]?.focus()
                      e.preventDefault()
                    }
                  } else if (e.key === 'ArrowLeft' && i > 0) {
                    inputRefs[i - 1]?.focus()
                  } else if (e.key === 'ArrowRight' && i < length - 1) {
                    inputRefs[i + 1]?.focus()
                  }
                })

                node.addEventListener('paste', (e: ClipboardEvent) => {
                  e.preventDefault()
                  const data = e.clipboardData?.getData('text') || ''
                  const digits = data.replace(/\D/g, '').slice(0, length)
                  for (let j = 0; j < length; j++) {
                    inputRefs[j].value = digits[j] || ''
                  }
                  emitChange(digits)
                  const focusIndex = Math.min(digits.length, length - 1)
                  inputRefs[focusIndex]?.focus()
                })

                node.addEventListener('focus', () => node.select())
              }),
            ]}
          />
        ))}
      </div>
    )
  }
}
