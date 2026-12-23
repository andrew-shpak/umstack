<script lang="ts">
  import '@umstack/core/css/input-otp'
  import type { SemanticColor, Size } from '@umstack/core/types'

  interface Props {
    color?: SemanticColor
    size?: Size
    length?: number
    value?: string
    disabled?: boolean
    readOnly?: boolean
  }

  let {
    color,
    size,
    length = 6,
    value = $bindable(''),
    disabled = false,
    readOnly = false,
  }: Props = $props()

  let inputRefs: HTMLInputElement[] = $state([])

  function cells(): string[] {
    const val = value || ''
    return Array.from({ length }, (_, i) => val[i] || '')
  }

  function setRef(i: number) {
    return (el: HTMLInputElement) => { inputRefs[i] = el }
  }

  function onInput(index: number, event: Event) {
    const target = event.target as HTMLInputElement
    const digit = target.value

    if (digit && !/^\d$/.test(digit)) {
      target.value = cells()[index] ?? ''
      return
    }

    const chars = (value || '').split('')
    while (chars.length < length) chars.push('')
    chars[index] = digit
    value = chars.join('').replace(/\s+$/, '')

    if (digit && index < length - 1) {
      inputRefs[index + 1]?.focus()
    }
  }

  function onKeydown(index: number, event: KeyboardEvent) {
    if (event.key === 'Backspace') {
      if (disabled || readOnly) return
      if (!(value || '')[index] && index > 0) {
        const chars = (value || '').split('')
        while (chars.length < length) chars.push('')
        chars[index - 1] = ''
        value = chars.join('').replace(/\s+$/, '')
        inputRefs[index - 1]?.focus()
        event.preventDefault()
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputRefs[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < length - 1) {
      inputRefs[index + 1]?.focus()
    }
  }

  function onPaste(event: ClipboardEvent) {
    event.preventDefault()
    if (disabled || readOnly) return
    const data = event.clipboardData?.getData('text') || ''
    const digits = data.replace(/\D/g, '').slice(0, length)
    // Pasted text without digits must not erase the code already entered.
    if (!digits) return
    value = digits
    const focusIndex = Math.min(digits.length, length - 1)
    inputRefs[focusIndex]?.focus()
  }

  function onFocus(event: FocusEvent) {
    ;(event.target as HTMLInputElement).select()
  }
</script>

<div
  class="input-otp"
  role="group"
  aria-label="One-time password"
  data-color={color}
  data-size={size}
  data-disabled={disabled ? 'true' : undefined}
>
  {#each cells() as cell, i}
    <input
      {@attach setRef(i)}
      class="input-otp-cell"
      type="text"
      inputmode="numeric"
      maxlength={1}
      pattern="[0-9]"
      autocomplete={i === 0 ? 'one-time-code' : 'off'}
      aria-label={`Digit ${i + 1} of ${length}`}
      value={cell}
      disabled={disabled || undefined}
      readonly={readOnly || undefined}
      oninput={(e) => onInput(i, e)}
      onkeydown={(e) => onKeydown(i, e)}
      onpaste={onPaste}
      onfocus={onFocus}
    />
  {/each}
</div>
