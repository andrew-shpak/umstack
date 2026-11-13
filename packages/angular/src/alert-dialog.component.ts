import '@umstack/core/css/alert-dialog'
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
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'

@Component({
  selector: 'um-alert-dlg',
  standalone: true,
  template: `
    <dialog
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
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
  open = model(false)
  size = input<AlertDialogSize>('sm')
  placement = input<ModalPlacement>('center')
  backdrop = input<ModalBackdrop>('opaque')
  noDismiss = input(false)
  noKeyboardDismiss = input(true)
  disableAnimation = input(false)

  openChange = output<boolean>()

  private dialogEl = viewChild<ElementRef<HTMLDialogElement>>('dialogEl')

  constructor() {
    afterNextRender(() => {
      const el = this.dialogEl()?.nativeElement
      if (!el) return

      el.addEventListener('cancel', (e) => {
        e.preventDefault()
        if (!this.noKeyboardDismiss()) {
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
