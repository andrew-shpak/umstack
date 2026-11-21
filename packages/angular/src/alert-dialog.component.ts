import '@umstack/core/css/alert-dialog'
import {
  Component,
  input,
  model,
  viewChild,
} from '@angular/core'
import type { ElementRef, OutputRef } from '@angular/core'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'
import { bindDialog } from './dialog-binding.js'

@Component({
  selector: 'um-alert-dlg',
  standalone: true,
  template: `
    <dialog
      #dialogEl
      class="alert-dialog"
      role="alertdialog"
      [attr.data-size]="size()"
      [attr.data-placement]="placement()"
      [attr.data-backdrop]="backdrop()"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <ng-content />
    </dialog>
  `,
})
export class UmAlertDialog {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  readonly open = model(false)
  readonly openChange: OutputRef<boolean> = this.open
  size = input<AlertDialogSize>('sm')
  placement = input<ModalPlacement>('center')
  backdrop = input<ModalBackdrop>('opaque')
  noDismiss = input(false)
  noKeyboardDismiss = input(true)
  disableAnimation = input(false)

  private readonly dialogEl = viewChild.required<ElementRef<HTMLDialogElement>>('dialogEl')

  constructor() {
    bindDialog(this.dialogEl, this.open, () => ({
      dismissable: !this.noDismiss(),
      keyboardDismissDisabled: this.noKeyboardDismiss(),
      label: this.ariaLabel(),
      labelledBy: this.ariaLabelledby(),
      describedBy: this.ariaDescribedby(),
      headingSelector: '.alert-dialog-heading',
      bodySelector: '.alert-dialog-body',
    }))
  }
}

@Component({
  selector: 'um-alert-dlg-header',
  standalone: true,
  template: `
    <header class="alert-dialog-header">
      <ng-content />
    </header>
  `,
})
export class UmAlertDialogHeader {}

@Component({
  selector: 'um-alert-dlg-heading',
  standalone: true,
  template: `
    <h2 class="alert-dialog-heading">
      <ng-content />
    </h2>
  `,
})
export class UmAlertDialogHeading {}

@Component({
  selector: 'um-alert-dlg-body',
  standalone: true,
  template: `
    <div class="alert-dialog-body">
      <ng-content />
    </div>
  `,
})
export class UmAlertDialogBody {}

@Component({
  selector: 'um-alert-dlg-footer',
  standalone: true,
  template: `
    <footer class="alert-dialog-footer">
      <ng-content />
    </footer>
  `,
})
export class UmAlertDialogFooter {}

@Component({
  selector: 'um-alert-dlg-icon',
  standalone: true,
  template: `
    <div class="alert-dialog-icon" [attr.data-status]="status()" aria-hidden="true">
      <ng-content />
    </div>
  `,
})
export class UmAlertDialogIcon {
  status = input<SemanticColor>()
}
