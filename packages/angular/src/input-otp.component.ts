import '@umstack/core/css/input-otp'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  model,
  type OutputRef,
  viewChildren,
  ElementRef,
} from '@angular/core'
import type { SemanticColor, Size } from '@umstack/core'

@Component({
  selector: 'um-input-otp',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="input-otp"
      role="group"
      aria-label="One-time password"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-disabled]="disabled() ? 'true' : null"
    >
      @for (cell of cells(); track $index) {
        <input
          #cellEl
          class="input-otp-cell"
          type="text"
          inputmode="numeric"
          [maxLength]="1"
          pattern="[0-9]"
          [autocomplete]="$index === 0 ? 'one-time-code' : 'off'"
          [attr.aria-label]="'Digit ' + ($index + 1) + ' of ' + length()"
          [value]="cell"
          [disabled]="disabled()"
          [readOnly]="readOnly()"
          (input)="onInput($index, $event)"
          (keydown)="onKeydown($index, $event)"
          (paste)="onPaste($event)"
          (focus)="onFocus($event)"
        />
      }
    </div>
  `,
})
export class UmInputOtp {
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly length = input(6)
  readonly disabled = input(false)
  readonly readOnly = input(false)
  readonly value = model('')

  readonly valueChange: OutputRef<string> = this.value
  readonly cellEls = viewChildren<ElementRef<HTMLInputElement>>('cellEl')

  cells() {
    const val = this.value() || ''
    const len = this.length()
    return Array.from({ length: len }, (_, i) => val[i] || '')
  }

  onInput(index: number, event: Event): void {
    const target = event.target as HTMLInputElement
    if (this.disabled() || this.readOnly()) {
      target.value = this.cells()[index] ?? ''
      return
    }
    const digit = target.value

    if (digit && !/^\d$/.test(digit)) {
      target.value = this.cells()[index] ?? ''
      return
    }

    const chars = (this.value() || '').split('')
    const len = this.length()
    while (chars.length < len) chars.push('')
    chars[index] = digit
    const newValue = chars.join('').replace(/\s+$/, '')
    this.value.set(newValue)

    if (digit && index < len - 1) {
      const els = this.cellEls()
      els[index + 1]?.nativeElement.focus()
    }
  }

  onKeydown(index: number, event: KeyboardEvent): void {
    const len = this.length()
    const els = this.cellEls()

    if (event.key === 'Backspace') {
      if (this.disabled() || this.readOnly()) return
      const val = this.value() || ''
      if (!val[index] && index > 0) {
        const chars = val.split('')
        while (chars.length < len) chars.push('')
        chars[index - 1] = ''
        const newValue = chars.join('').replace(/\s+$/, '')
        this.value.set(newValue)
        els[index - 1]?.nativeElement.focus()
        event.preventDefault()
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      els[index - 1]?.nativeElement.focus()
    } else if (event.key === 'ArrowRight' && index < len - 1) {
      els[index + 1]?.nativeElement.focus()
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault()
    if (this.disabled() || this.readOnly()) return
    const data = event.clipboardData?.getData('text') || ''
    const len = this.length()
    const digits = data.replace(/\D/g, '').slice(0, len)
    // Pasted text without digits must not erase the code already entered.
    if (!digits) return
    this.value.set(digits)
    const focusIndex = Math.min(digits.length, len - 1)
    const els = this.cellEls()
    els[focusIndex]?.nativeElement.focus()
  }

  onFocus(event: FocusEvent): void {
    ;(event.target as HTMLInputElement).select()
  }
}
