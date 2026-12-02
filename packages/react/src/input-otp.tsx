import '@umstack/core/css/input-otp'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import { useState, useRef, useCallback, useEffect, type Ref } from 'react'

export interface InputOTPProps {
  value?: string
  defaultValue?: string
  length?: number
  disabled?: boolean
  readOnly?: boolean
  color?: SemanticColor
  size?: Size
  className?: string
  ref?: Ref<HTMLDivElement>
  onChange?: (value: string) => void
}

export function InputOTP({
  value: controlledValue,
  defaultValue = '',
  length = 6,
  disabled,
  readOnly,
  color,
  size,
  className,
  ref,
  onChange,
}: InputOTPProps) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const currentValue = isControlled ? controlledValue : internalValue
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    inputsRef.current = inputsRef.current.slice(0, length)
  }, [length])

  const updateValue = useCallback(
    (newValue: string) => {
      if (!isControlled) {
        setInternalValue(newValue)
      }
      onChange?.(newValue)
    },
    [isControlled, onChange],
  )

  const handleInput = useCallback(
    (index: number, digit: string) => {
      if (digit && !/^\d$/.test(digit)) return

      const chars = currentValue.split('')
      while (chars.length < length) chars.push('')
      chars[index] = digit
      const newValue = chars.join('').replace(/\s+$/, '')

      updateValue(newValue)

      if (digit && index < length - 1) {
        inputsRef.current[index + 1]?.focus()
      }
    },
    [currentValue, length, updateValue],
  )

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace') {
        if (disabled || readOnly) return
        if (!currentValue[index] && index > 0) {
          const chars = currentValue.split('')
          while (chars.length < length) chars.push('')
          chars[index - 1] = ''
          updateValue(chars.join('').replace(/\s+$/, ''))
          inputsRef.current[index - 1]?.focus()
          e.preventDefault()
        }
      } else if (e.key === 'ArrowLeft' && index > 0) {
        inputsRef.current[index - 1]?.focus()
      } else if (e.key === 'ArrowRight' && index < length - 1) {
        inputsRef.current[index + 1]?.focus()
      }
    },
    [currentValue, length, updateValue, disabled, readOnly],
  )

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      e.preventDefault()
      if (disabled || readOnly) return
      const data = e.clipboardData.getData('text')
      const digits = data.replace(/\D/g, '').slice(0, length)
      // Pasted text without digits must not erase the code already entered.
      if (!digits) return
      updateValue(digits)
      const focusIndex = Math.min(digits.length, length - 1)
      inputsRef.current[focusIndex]?.focus()
    },
    [length, updateValue, disabled, readOnly],
  )

  return (
    <div
      ref={ref}
      className={cls('input-otp', className)}
      role="group"
      aria-label="One-time password"
      data-color={color}
      data-size={size}
      data-disabled={disabled ? 'true' : undefined}
    >
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el
          }}
          className="input-otp-cell"
          type="text"
          inputMode="numeric"
          maxLength={1}
          pattern="[0-9]"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1} of ${length}`}
          value={currentValue[i] || ''}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(e) => handleInput(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  )
}
