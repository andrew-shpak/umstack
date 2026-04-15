import '@umstack/core/css/drawer'
import {
  Component,
  input,
  model,
  output,
  viewChild,
  afterNextRender,
  effect,
  ElementRef,
} from '@angular/core'
import type { DrawerSize, DrawerPlacement } from '@umstack/core'

@Component({
  selector: 'um-drw',
  standalone: true,
  template: `
    <dialog
      #dialogEl
      class="drawer"
      [attr.data-placement]="placement()"
      [attr.data-size]="size()"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      @if (!hideCloseButton()) {
        <button
          type="button"
          class="drawer-close"
          aria-label="Close"
          (click)="closeDrawer()"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      }
      <ng-content />
    </dialog>
  `,
})
export class UmDrawer {
  open = model(false)
  placement = input<DrawerPlacement>('right')
  size = input<DrawerSize>()
  noDismiss = input(false)
  hideCloseButton = input(false)
  disableAnimation = input(false)

  openChange = output<boolean>()

  private dialogEl = viewChild<ElementRef<HTMLDialogElement>>('dialogEl')

  constructor() {
    afterNextRender(() => {
      const el = this.dialogEl()?.nativeElement
      if (!el) return

      el.addEventListener('cancel', (e) => {
        e.preventDefault()
        if (!this.noDismiss()) {
          this.open.set(false)
          this.openChange.emit(false)
        }
      })

      el.addEventListener('click', (e) => {
        if (this.noDismiss()) return
        if (e.target === el) {
          this.open.set(false)
          this.openChange.emit(false)
        }
      })
    })

    effect(() => {
      const el = this.dialogEl()?.nativeElement
      if (!el) return

      if (this.open()) {
        if (!el.open) {
          el.showModal()
        }
      } else {
        if (el.open) {
          el.close()
        }
      }
    })
  }

  closeDrawer() {
    this.open.set(false)
    this.openChange.emit(false)
  }
}

@Component({
  selector: 'um-drw-header',
  standalone: true,
  template: `
    <header class="drawer-header">
      <ng-content />
    </header>
  `,
})
export class UmDrawerHeader {}

@Component({
  selector: 'um-drw-body',
  standalone: true,
  template: `
    <div class="drawer-body">
      <ng-content />
    </div>
  `,
})
export class UmDrawerBody {}

@Component({
  selector: 'um-drw-footer',
  standalone: true,
  template: `
    <footer class="drawer-footer">
      <ng-content />
    </footer>
  `,
})
export class UmDrawerFooter {}
