import { on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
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
  onValueChange?: (value: string) => void
  class?: string
}

export function InputOTP(handle: Handle<InputOTPProps & { setup?: InputOTPSetup }>) {
  const setup = handle.props.setup ?? {}

  let { color, size } = setup
  let props: InputOTPProps = {}
  let length = 6
  let cells: string[] | undefined
  let currentCells: string[] = []
  const inputRefs: Array<HTMLInputElement | undefined> = []

  const fromValue = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, length)
    return Array.from({ length }, (_, index) => digits[index] ?? '')
  }
  const syncCells = () => {
    inputRefs.forEach((input, index) => {
      if (input) input.value = currentCells[index] ?? ''
    })
  }
  const emitChange = (next: string[]) => {
    if (props.disabled || props.readOnly) return
    if (props.value === undefined) {
      cells = next
      currentCells = next
    }
    syncCells()
    props.onValueChange?.(next.join(''))
    syncCells()
    handle.update()
  }

  return () => {
    const current = handle.props

    props = current
    const requestedLength = current.length ?? 6
    length = Number.isFinite(requestedLength) ? Math.max(1, Math.floor(requestedLength)) : 6
    if (!cells) cells = fromValue(current.defaultValue ?? '')
    currentCells = current.value !== undefined
      ? fromValue(current.value)
      : Array.from({ length }, (_, index) => cells![index] ?? '')
    cells = currentCells
    handle.queueTask(syncCells)

    return (
      <div
        class={cls('input-otp', current.class)}
        role="group"
        aria-label="One-time password"
        data-color={color}
        data-size={size}
        data-disabled={current.disabled ? 'true' : undefined}
        data-readonly={current.readOnly ? 'true' : undefined}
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
            value={currentCells[i]}
            disabled={current.disabled}
            readOnly={current.readOnly}
            mix={[
              ref((node: HTMLInputElement, signal) => {
                inputRefs[i] = node
                signal.addEventListener('abort', () => {
                  if (inputRefs[i] === node) inputRefs[i] = undefined
                }, { once: true })
              }),
              on('input', event => {
                const node = event.currentTarget as HTMLInputElement
                if (props.disabled || props.readOnly) {
                  syncCells()
                  return
                }
                const digit = node.value
                if (digit && !/^\d+$/.test(digit)) {
                  syncCells()
                  return
                }
                const next = [...currentCells]
                if (digit) {
                  for (let index = 0; index < digit.length && i + index < length; index++) {
                    next[i + index] = digit[index]!
                  }
                } else {
                  next[i] = ''
                }
                emitChange(next)
                if (digit) inputRefs[Math.min(i + digit.length, length - 1)]?.focus()
              }),
              on('keydown', e => {
                if (props.disabled) return
                if (e.key === 'Backspace') {
                  if (props.readOnly) return
                  const target = currentCells[i] || i === 0 ? i : i - 1
                  const next = [...currentCells]
                  next[target] = ''
                  emitChange(next)
                  inputRefs[target]?.focus()
                  e.preventDefault()
                } else if (e.key === 'ArrowLeft' && i > 0) {
                  inputRefs[i - 1]?.focus()
                  e.preventDefault()
                } else if (e.key === 'ArrowRight' && i < length - 1) {
                  inputRefs[i + 1]?.focus()
                  e.preventDefault()
                }
              }),
              on('paste', e => {
                if (props.disabled || props.readOnly) return
                e.preventDefault()
                const data = e.clipboardData?.getData('text') || ''
                const digits = data.replace(/\D/g, '').slice(0, length)
                if (!digits) return
                emitChange(fromValue(digits))
                const focusIndex = Math.min(digits.length, length - 1)
                inputRefs[focusIndex]?.focus()
              }),
              on('focus', event => (event.currentTarget as HTMLInputElement).select()),
            ]}
          />
        ))}
      </div>
    )
  }
}
