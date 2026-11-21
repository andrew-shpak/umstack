import '@umstack/core/css/drawer'
import {
  Component,
  input,
  model,
  viewChild,
} from '@angular/core'
import type { ElementRef, OutputRef } from '@angular/core'
import type { DrawerSize, DrawerPlacement } from '@umstack/core'
import { bindDialog } from './dialog-binding.js'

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
          data-dialog-close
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
  readonly open = model(false)
  readonly openChange: OutputRef<boolean> = this.open
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  placement = input<DrawerPlacement>('right')
  size = input<DrawerSize>()
  noDismiss = input(false)
  hideCloseButton = input(false)
  disableAnimation = input(false)

  private readonly dialogEl = viewChild.required<ElementRef<HTMLDialogElement>>('dialogEl')

  constructor() {
    bindDialog(this.dialogEl, this.open, () => ({
      dismissable: !this.noDismiss(),
      keyboardDismissDisabled: this.noDismiss(),
      label: this.ariaLabel(),
      labelledBy: this.ariaLabelledby(),
      describedBy: this.ariaDescribedby(),
      headingSelector: '.drawer-header',
      bodySelector: '.drawer-body',
    }))
  }

  closeDrawer() {
    this.open.set(false)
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
