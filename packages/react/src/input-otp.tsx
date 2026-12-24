import '@umstack/core/css/input-otp'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import {
  useState,
  useRef,
  useCallback,
  useEffect,
  type ClipboardEvent,
  type KeyboardEvent,
  type Ref,
} from 'react'
import { observeFormReset } from './form-reset.js'
import { mergeRefs } from './merge-refs.js'

export interface InputOTPProps {
  'aria-label'?: string
  name?: string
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
  onComplete?: (value: string) => void
}

function buildCells(value: string, length: number): string[] {
  const digits = value.replace(/\D/g, '').slice(0, length)
  return Array.from({ length }, (_, index) => digits[index] ?? '')
}

export function InputOTP({
  'aria-label': ariaLabel = 'One-time password',
  name,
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
  onComplete,
}: InputOTPProps) {
  const resolvedLength = Number.isFinite(length) ? Math.max(1, Math.floor(length)) : 6
  const isControlled = controlledValue !== undefined
  const initialDefaultRef = useRef(defaultValue)
  const [localCells, setLocalCells] = useState<string[]>(() =>
    buildCells(isControlled ? controlledValue : defaultValue, resolvedLength),
  )

  const normalizedControlled = isControlled
    ? controlledValue.replace(/\D/g, '').slice(0, resolvedLength)
    : undefined

  // When controlled, preserve cell positions while their joined digits still match
  // the controlled value; otherwise rebuild positions from the new controlled value.
  const currentCells = isControlled
    ? (localCells.length === resolvedLength && localCells.join('') === normalizedControlled
        ? localCells
        : buildCells(controlledValue, resolvedLength))
    : (localCells.length === resolvedLength
        ? localCells
        : Array.from({ length: resolvedLength }, (_, index) => localCells[index] ?? ''))

  const joinedValue = currentCells.join('')

  const wrapperRef = useRef<HTMLDivElement>(null)
  const setWrapperRef = mergeRefs(wrapperRef, ref)
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])

  const lastCompletedRef = useRef<string | null>(
    joinedValue.length === resolvedLength ? joinedValue : null,
  )
  if (joinedValue.length < resolvedLength && lastCompletedRef.current !== null) {
    lastCompletedRef.current = null
  }

  const latestRef = useRef({
    isControlled,
    resolvedLength,
    currentCells,
  })
  latestRef.current = {
    isControlled,
    resolvedLength,
    currentCells,
  }

  useEffect(() => {
    inputsRef.current = inputsRef.current.slice(0, resolvedLength)
  }, [resolvedLength])

  useEffect(() => {
    const form = inputsRef.current[0]?.form ?? wrapperRef.current?.closest('form')
    if (!form) return
    return observeFormReset(form, () => {
      const { isControlled: controlled, resolvedLength: len, currentCells: cells } = latestRef.current
      if (controlled) {
        inputsRef.current.forEach((input, index) => {
          if (input) input.value = cells[index] ?? ''
        })
        return
      }
      const resetCells = buildCells(initialDefaultRef.current, len)
      const resetJoined = resetCells.join('')
      lastCompletedRef.current = resetJoined.length === len ? resetJoined : null
      setLocalCells(resetCells)
    })
  }, [])

  const updateCells = useCallback(
    (next: string[]) => {
      const nextJoined = next.join('')
      setLocalCells(next)
      onChange?.(nextJoined)
      if (nextJoined.length === resolvedLength) {
        if (lastCompletedRef.current !== nextJoined) {
          lastCompletedRef.current = nextJoined
          onComplete?.(nextJoined)
        }
      } else {
        lastCompletedRef.current = null
      }
    },
    [resolvedLength, onChange, onComplete],
  )

  const handleInput = useCallback(
    (index: number, raw: string) => {
      if (disabled || readOnly) return
      if (raw && !/^\d+$/.test(raw)) return

      const next = [...currentCells]
      if (raw) {
        for (let offset = 0; offset < raw.length && index + offset < resolvedLength; offset++) {
          next[index + offset] = raw[offset]!
        }
      } else {
        next[index] = ''
      }

      updateCells(next)

      if (raw) {
        const focusIndex = Math.min(index + raw.length, resolvedLength - 1)
        inputsRef.current[focusIndex]?.focus()
      }
    },
    [disabled, readOnly, currentCells, resolvedLength, updateCells],
  )

  const handleKeyDown = useCallback(
    (index: number, e: KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return
      if (e.key === 'Backspace') {
        if (readOnly) return
        e.preventDefault()
        const target = currentCells[index] || index === 0 ? index : index - 1
        if (currentCells[target] !== '') {
          const next = [...currentCells]
          next[target] = ''
          updateCells(next)
        }
        inputsRef.current[target]?.focus()
      } else if (e.key === 'ArrowLeft' && index > 0) {
        e.preventDefault()
        inputsRef.current[index - 1]?.focus()
      } else if (e.key === 'ArrowRight' && index < resolvedLength - 1) {
        e.preventDefault()
        inputsRef.current[index + 1]?.focus()
      }
    },
    [currentCells, resolvedLength, updateCells, disabled, readOnly],
  )

  const handlePaste = useCallback(
    (e: ClipboardEvent) => {
      e.preventDefault()
      if (disabled || readOnly) return
      const data = e.clipboardData.getData('text')
      const digits = data.replace(/\D/g, '').slice(0, resolvedLength)
      // Pasted text without digits must not erase the code already entered.
      if (!digits) return
      updateCells(buildCells(digits, resolvedLength))
      const focusIndex = Math.min(digits.length, resolvedLength - 1)
      inputsRef.current[focusIndex]?.focus()
    },
    [resolvedLength, updateCells, disabled, readOnly],
  )

  return (
    <div
      ref={setWrapperRef}
      className={cls('input-otp', className)}
      role="group"
      aria-label={ariaLabel}
      data-color={color}
      data-size={size}
      data-disabled={disabled ? 'true' : undefined}
      data-readonly={readOnly ? 'true' : undefined}
    >
      {name && (
        <input
          type="hidden"
          name={name}
          value={joinedValue}
          disabled={disabled}
        />
      )}
      {Array.from({ length: resolvedLength }, (_, i) => (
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
          aria-label={`Digit ${i + 1} of ${resolvedLength}`}
          value={currentCells[i] ?? ''}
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
