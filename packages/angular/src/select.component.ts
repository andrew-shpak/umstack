import '@umstack/core/css/select'
import {
  Component,
  input,
  model,
  output,
  signal,
  computed,
  viewChild,
  afterNextRender,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core'

import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'

let selectCounter = 0

@Component({
  selector: 'um-select',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      class="select-wrapper"
      [attr.data-variant]="variant()"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-radius]="radius()"
      [attr.data-label-placement]="labelPlacement()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="errorMessage() ? 'true' : null"
      [attr.data-has-value]="resolvedValue() ? 'true' : null"
      (focusout)="handleFocusOut($event)"
    >
      @if (label() && labelPlacement() !== 'inside') {
        <label class="select-label">{{ label() }}</label>
      }
      <div class="select-main-wrapper">
        <input type="hidden" [name]="name()" [value]="resolvedValue()" />
        <div
          #fieldEl
          class="select-field-wrapper"
          [style]="'anchor-name: ' + anchorName"
          role="combobox"
          [tabIndex]="disabled() ? -1 : 0"
          [attr.data-open]="isOpen() ? 'true' : null"
          [attr.aria-expanded]="isOpen()"
          aria-haspopup="listbox"
          [attr.aria-controls]="listboxId"
          [attr.aria-invalid]="errorMessage() ? true : null"
          [attr.aria-disabled]="disabled() || null"
          (click)="handleFieldClick()"
          (keydown)="handleKeyDown($event)"
        >
          @if (label() && labelPlacement() === 'inside') {
            <label class="select-label">{{ label() }}</label>
          }
          <div class="select-control-row">
            <span [class]="resolvedLabel() ? 'select-value' : 'select-value select-placeholder'">
              {{ resolvedLabel() || placeholder() || '' }}
            </span>
            @if (clearable() && !disabled()) {
              <span
                class="select-clear"
                (mousedown)="$event.preventDefault(); $event.stopPropagation()"
                (click)="$event.stopPropagation(); clearSelection()"
              >
                <button type="button" class="select-clear-btn" aria-label="Clear selection" tabindex="-1">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </span>
            }
            <span class="select-icon" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="currentColor" width="1em" height="1em">
                <path d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
              </svg>
            </span>
          </div>
        </div>
        <div
          #listboxEl
          [id]="listboxId"
          class="select-listbox"
          popover="manual"
          role="listbox"
          [style]="'position-anchor: ' + anchorName"
        >
          @for (option of options(); track option.value; let i = $index) {
            <div
              class="select-option"
              role="option"
              [id]="listboxId + '-option-' + i"
              [attr.data-value]="option.value"
              [attr.data-disabled]="option.disabled ? 'true' : null"
              [attr.data-selected]="resolvedValue() === option.value ? 'true' : null"
              [attr.data-active]="activeIndex() === i ? 'true' : null"
              [attr.aria-selected]="resolvedValue() === option.value || null"
              (mousedown)="$event.preventDefault(); selectOption(i)"
            >
              {{ option.label }}
            </div>
          }
        </div>
        @if (errorMessage() || description()) {
          <div class="select-helper">
            @if (errorMessage()) {
              <span class="select-error">{{ errorMessage() }}</span>
            } @else if (description()) {
              <span class="select-description">{{ description() }}</span>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class UmSelect {
  variant = input<InputVariant>()
  color = input<SemanticColor>()
  size = input<Size>()
  radius = input<Radius>()
  labelPlacement = input<LabelPlacement>('outside')
  name = input<string>()
  label = input<string>()
  placeholder = input<string>()
  description = input<string>()
  errorMessage = input<string>()
  value = model<string>('')
  defaultValue = input<string>()
  options = input<SelectOption[]>([])
  disabled = input(false)
  required = input(false)
  clearable = input(false)

  selectionChange = output<{ value: string; label: string }>()

  private fieldElRef = viewChild<ElementRef<HTMLElement>>('fieldEl')
  private listboxElRef = viewChild<ElementRef<HTMLElement>>('listboxEl')

  isOpen = signal(false)
  activeIndex = signal(-1)

  readonly listboxId: string
  readonly anchorName: string

  resolvedValue = computed(() => this.value() ?? '')
  resolvedLabel = computed(() => {
    const val = this.resolvedValue()
    const opts = this.options()
    return opts.find((o) => o.value === val)?.label ?? ''
  })

  constructor() {
    const count = selectCounter++
    this.listboxId = `um-select-listbox-${count}`
    this.anchorName = `--select-anchor-${count}`

    // Initialize from defaultValue
    afterNextRender(() => {
      const dv = this.defaultValue()
      if (dv && !this.value()) {
        this.value.set(dv)
      }
    })
  }

  handleFieldClick() {
    if (this.disabled()) return
    if (this.isOpen()) this.close()
    else this.open()
  }

  handleFocusOut(e: FocusEvent) {
    const wrapper = (e.currentTarget as HTMLElement)
    requestAnimationFrame(() => {
      if (!wrapper.contains(document.activeElement)) {
        this.close()
      }
    })
  }

  open() {
    if (this.isOpen()) return
    this.isOpen.set(true)
    this.activeIndex.set(this.options().findIndex((o) => o.value === this.resolvedValue()))
    this.syncPopover(true)
  }

  close() {
    if (!this.isOpen()) return
    this.isOpen.set(false)
    this.activeIndex.set(-1)
    this.syncPopover(false)
  }

  selectOption(index: number) {
    const opts = this.options()
    const option = opts[index]
    if (!option || option.disabled) return
    this.value.set(option.value)
    this.selectionChange.emit({ value: option.value, label: option.label })
    this.close()
  }

  clearSelection() {
    this.value.set('')
    this.selectionChange.emit({ value: '', label: '' })
    this.close()
    this.fieldElRef()?.nativeElement?.focus()
  }

  handleKeyDown(e: KeyboardEvent) {
    if (this.disabled()) return
    const opts = this.options()
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (this.isOpen() && this.activeIndex() >= 0) {
          this.selectOption(this.activeIndex())
        } else {
          if (this.isOpen()) this.close()
          else this.open()
        }
        break
      case 'ArrowDown':
        e.preventDefault()
        if (!this.isOpen()) { this.open(); return }
        for (let i = this.activeIndex() + 1; i < opts.length; i++) {
          if (!opts[i].disabled) { this.activeIndex.set(i); return }
        }
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!this.isOpen()) { this.open(); return }
        for (let i = this.activeIndex() - 1; i >= 0; i--) {
          if (!opts[i].disabled) { this.activeIndex.set(i); return }
        }
        break
      case 'Escape':
        if (this.isOpen()) { e.preventDefault(); this.close() }
        break
      case 'Home':
        if (this.isOpen()) {
          e.preventDefault()
          for (let i = 0; i < opts.length; i++) {
            if (!opts[i].disabled) { this.activeIndex.set(i); return }
          }
        }
        break
      case 'End':
        if (this.isOpen()) {
          e.preventDefault()
          for (let i = opts.length - 1; i >= 0; i--) {
            if (!opts[i].disabled) { this.activeIndex.set(i); return }
          }
        }
        break
    }
  }

  private syncPopover(show: boolean) {
    const el = this.listboxElRef()?.nativeElement
    if (!el) return
    try {
      if (show && !el.matches(':popover-open')) el.showPopover()
      else if (!show && el.matches(':popover-open')) el.hidePopover()
    } catch {}
  }
}
