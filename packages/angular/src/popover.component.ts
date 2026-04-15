import '@umstack/core/css/popover'
import {
  Component,
  input,
  model,
  output,
  viewChild,
  afterNextRender,
  ElementRef,
} from '@angular/core'
import type { PopoverPlacement } from '@umstack/core'

let popoverCounter = 0

@Component({
  selector: 'um-popover',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <button
      type="button"
      class="popover-trigger"
      [attr.popovertarget]="!isControlled() ? resolvedId : null"
      [attr.aria-controls]="resolvedId"
      [attr.aria-haspopup]="popoverRole()"
      [attr.aria-expanded]="isControlled() ? open() : null"
      (click)="handleTriggerClick($event)"
    >
      <ng-content select="[trigger]" />
    </button>
    <div
      #popoverEl
      [id]="resolvedId"
      class="popover"
      [attr.popover]="isControlled() ? 'manual' : 'auto'"
      [attr.role]="popoverRole()"
      [attr.data-placement]="placement()"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <span *ngIf="showArrow()" class="popover-arrow" aria-hidden="true"></span>
      <ng-content />
    </div>
  `,
})
export class UmPopover {
  open = model(false)
  placement = input<PopoverPlacement>('bottom')
  showArrow = input(false)
  popoverRole = input<string>('dialog')
  disableAnimation = input(false)

  openChange = output<boolean>()

  private popoverEl = viewChild<ElementRef<HTMLElement>>('popoverEl')
  readonly resolvedId = `um-popover-${popoverCounter++}`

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
    afterNextRender(() => {
      const el = this.popoverEl()?.nativeElement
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
