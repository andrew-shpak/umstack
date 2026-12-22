import '@umstack/core/css/autocomplete'
import {
  Component,
  input,
  model,
  output,
  signal,
  computed,
  viewChild,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core'

import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, AutocompleteItem } from '@umstack/core'

let autocompleteCounter = 0

@Component({
  selector: 'um-autocomplete',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      class="autocomplete-wrapper"
      [attr.data-variant]="variant()"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-radius]="radius()"
      [attr.data-label-placement]="labelPlacement()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-readonly]="readOnly() ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="errorMessage() ? 'true' : null"
      [attr.data-has-value]="value() ? 'true' : null"
      (focusout)="handleFocusOut($event)"
    >
      @if (label() && labelPlacement() !== 'inside') {
        <label class="autocomplete-label" [for]="inputId">{{ label() }}</label>
      }
      <div class="autocomplete-main-wrapper">
        <div
          class="autocomplete-input-wrapper"
          [style]="'anchor-name: ' + anchorName"
        >
          @if (label() && labelPlacement() === 'inside') {
            <label class="autocomplete-label" [for]="inputId">{{ label() }}</label>
          }
          <div class="autocomplete-control-row">
            <div class="autocomplete-inner-wrapper">
              <ng-content select="[startContent]" />
              <input
                #inputEl
                [id]="inputId"
                class="autocomplete-input"
                type="text"
                [name]="name()"
                [value]="value()"
                [placeholder]="placeholder() || ''"
                [disabled]="disabled()"
                [readOnly]="readOnly()"
                [required]="required()"
                role="combobox"
                aria-autocomplete="list"
                [attr.aria-expanded]="isOpen()"
                aria-haspopup="listbox"
                [attr.aria-controls]="listboxId"
                [attr.aria-describedby]="(errorMessage() || description()) ? helperId : null"
                [attr.aria-invalid]="errorMessage() ? true : null"
                [attr.aria-activedescendant]="activeIndex() >= 0 ? listboxId + '-option-' + activeIndex() : null"
                autocomplete="off"
                (focus)="handleFocus()"
                (input)="handleInput($event)"
                (keydown)="handleKeyDown($event)"
              />
              <ng-content select="[endContent]" />
            </div>
            @if (clearable() && !disabled() && !readOnly()) {
              <span
                class="autocomplete-clear"
                (mousedown)="$event.preventDefault(); $event.stopPropagation()"
                (click)="$event.stopPropagation(); clearInput()"
              >
                <button type="button" class="autocomplete-clear-btn" aria-label="Clear input" tabindex="-1">
                  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </span>
            }
            @if (!readOnly()) {
              <button
                type="button"
                class="autocomplete-icon"
                aria-label="Toggle suggestions"
                aria-haspopup="listbox"
                [attr.aria-expanded]="isOpen()"
                [attr.aria-controls]="listboxId"
                [disabled]="disabled()"
                (mousedown)="$event.preventDefault()"
                (click)="toggleFromButton()"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" width="1em" height="1em">
                  <path d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
                </svg>
              </button>
            }
          </div>
        </div>
        <div
          #listboxEl
          [id]="listboxId"
          class="autocomplete-listbox"
          popover="manual"
          role="listbox"
          [style]="'position-anchor: ' + anchorName"
        >
          @if (filteredItems().length > 0) {
            <div class="autocomplete-items">
              @for (item of filteredItems(); track item.value; let i = $index) {
                <div
                  class="autocomplete-item"
                  role="option"
                  [id]="listboxId + '-option-' + i"
                  [attr.data-value]="item.value"
                  [attr.data-disabled]="item.disabled ? 'true' : null"
                  [attr.data-selected]="selectedValue() === item.value ? 'true' : null"
                  [attr.data-active]="activeIndex() === i ? 'true' : null"
                  [attr.aria-selected]="selectedValue() === item.value || null"
                  (mousedown)="$event.preventDefault()"
                  (click)="selectItem(i)"
                >
                  <span class="autocomplete-item-content">
                    {{ item.label }}
                    @if (item.description) {
                      <span class="autocomplete-item-description">
                        {{ item.description }}
                      </span>
                    }
                  </span>
                </div>
              }
            </div>
          } @else {
            <div class="autocomplete-empty">
              {{ emptyContent() }}
            </div>
          }
        </div>
        @if (errorMessage() || description()) {
          <div class="autocomplete-helper" [id]="helperId">
            @if (errorMessage()) {
              <span class="autocomplete-error">{{ errorMessage() }}</span>
            } @else if (description()) {
              <span class="autocomplete-description">{{ description() }}</span>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class UmAutocomplete {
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
  items = input<AutocompleteItem[]>([])
  disabled = input(false)
  readOnly = input(false)
  required = input(false)
  clearable = input(false)
  emptyContent = input('No results found')

  selectionChange = output<{ value: string; label: string }>()
  inputChange = output<{ value: string }>()

  private inputElRef = viewChild<ElementRef<HTMLInputElement>>('inputEl')
  private listboxElRef = viewChild<ElementRef<HTMLElement>>('listboxEl')

  isOpen = signal(false)
  activeIndex = signal(-1)
  selectedValue = signal('')

  readonly inputId: string
  readonly helperId: string
  readonly listboxId: string
  readonly anchorName: string

  filteredItems = computed(() => {
    const query = this.value().toLowerCase()
    return this.items().filter(
      (item) => !this.value() || item.label.toLowerCase().includes(query),
    )
  })

  constructor() {
    const count = autocompleteCounter++
    this.inputId = `um-autocomplete-input-${count}`
    this.helperId = `um-autocomplete-helper-${count}`
    this.listboxId = `um-autocomplete-listbox-${count}`
    this.anchorName = `--autocomplete-anchor-${count}`
  }

  handleFocus() {
    if (this.disabled() || this.readOnly()) return
    this.open()
  }

  handleInput(e: Event) {
    const query = (e.target as HTMLInputElement).value
    this.value.set(query)
    this.selectedValue.set('')
    this.activeIndex.set(-1)
    if (!this.isOpen()) {
      this.isOpen.set(true)
      this.syncPopover(true)
    }
    this.inputChange.emit({ value: query })
  }

  handleFocusOut(e: FocusEvent) {
    const wrapper = e.currentTarget as HTMLElement
    requestAnimationFrame(() => {
      if (!wrapper.contains(document.activeElement)) {
        this.close()
      }
    })
  }

  toggleFromButton() {
    if (this.disabled() || this.readOnly()) return
    const shouldOpen = !this.isOpen()
    this.inputElRef()?.nativeElement?.focus({ preventScroll: true })
    if (shouldOpen) this.open()
    else this.close()
  }

  open() {
    if (this.isOpen()) return
    this.isOpen.set(true)
    this.activeIndex.set(-1)
    this.syncPopover(true)
  }

  close() {
    if (!this.isOpen()) return
    this.isOpen.set(false)
    this.activeIndex.set(-1)
    this.syncPopover(false)
  }

  selectItem(index: number) {
    if (this.disabled() || this.readOnly()) return
    const items = this.filteredItems()
    const item = items[index]
    if (!item || item.disabled) return
    this.value.set(item.label)
    this.selectedValue.set(item.value)
    this.selectionChange.emit({ value: item.value, label: item.label })
    this.inputChange.emit({ value: item.label })
    this.inputElRef()?.nativeElement?.focus({ preventScroll: true })
    this.close()
  }

  clearInput() {
    this.value.set('')
    this.selectedValue.set('')
    this.inputChange.emit({ value: '' })
    this.inputElRef()?.nativeElement?.focus()
  }

  handleKeyDown(e: KeyboardEvent) {
    const items = this.filteredItems()
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        if (!this.isOpen()) { this.open(); return }
        if (items.length === 0) return
        this.activeIndex.set(Math.min(this.activeIndex() + 1, items.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!this.isOpen() || items.length === 0) return
        this.activeIndex.set(Math.max(this.activeIndex() - 1, 0))
        break
      case 'Enter':
        if (this.activeIndex() >= 0 && items[this.activeIndex()]) {
          e.preventDefault()
          this.selectItem(this.activeIndex())
        }
        break
      case 'Escape':
        if (this.isOpen()) { e.preventDefault(); this.close() }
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
