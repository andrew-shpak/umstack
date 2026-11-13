import '@umstack/core/css/dropdown'
import {
  Component,
  input,
  model,
  output,
  viewChild,
  afterNextRender,
  ElementRef,
} from '@angular/core'

let dropdownCounter = 0

@Component({
  selector: 'um-dropdown',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <button
      [id]="triggerId"
      type="button"
      class="dropdown-trigger"
      [attr.popovertarget]="!isControlled() ? menuId : null"
      [attr.aria-controls]="menuId"
      aria-haspopup="menu"
      [attr.aria-expanded]="isControlled() ? open() : null"
      (click)="handleTriggerClick($event)"
    >
      <ng-content select="[trigger]" />
    </button>
    <div
      #menuEl
      [id]="menuId"
      class="dropdown"
      [attr.popover]="isControlled() ? 'manual' : 'auto'"
      role="menu"
      [attr.aria-labelledby]="triggerId"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmDropdown {
  open = model(false)
  disableAnimation = input(false)

  openChange = output<boolean>()

  private menuElRef = viewChild<ElementRef<HTMLElement>>('menuEl')
  readonly menuId: string
  readonly triggerId: string

  isControlled() {
    return this.open() !== undefined
  }

  handleTriggerClick(e: Event) {
    if (!this.isControlled()) return
    e.preventDefault()
    const next = !this.open()
    this.open.set(next)
    this.openChange.emit(next)
  }

  constructor() {
    const count = dropdownCounter++
    this.menuId = `um-dropdown-${count}`
    this.triggerId = `um-dropdown-trigger-${count}`

    afterNextRender(() => {
      const el = this.menuElRef()?.nativeElement
      if (!el) return

      el.addEventListener('toggle', (e: Event) => {
        const toggleEvent = e as ToggleEvent
        const nextOpen = toggleEvent.newState === 'open'
        this.open.set(nextOpen)
        this.openChange.emit(nextOpen)
      })
    })
  }
}

@Component({
  selector: 'um-dropdown-item',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <button type="button" [disabled]="disabled()"
      class="dropdown-item"
      role="menuitem"
      [tabIndex]="disabled() ? -1 : 0"
      [attr.data-active]="active() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-danger]="danger() ? 'true' : null"
    >
      <ng-content />
    </button>
  `,
})
export class UmDropdownItem {
  active = input(false)
  disabled = input(false)
  danger = input(false)
}
