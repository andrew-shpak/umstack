import '@umstack/core/css/alert-dialog'
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  input,
  model,
  output,
  viewChild,
  afterNextRender,
  ElementRef,
} from '@angular/core'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'

@Component({
  selector: 'um-alert-dlg',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-alert-dialog
      #umAlertDialog
      [attr.open]="open() ? '' : null"
      [attr.size]="size()"
      [attr.placement]="placement()"
      [attr.backdrop]="backdrop()"
      [attr.no-dismiss]="noDismiss() ? '' : null"
      [attr.no-keyboard-dismiss]="noKeyboardDismiss() ? '' : null"
      [attr.disable-animation]="disableAnimation() ? '' : null"
    >
      <ng-content />
    </um-alert-dialog>
  `,
})
export class UmAlertDialog {
  open = model(false)
  size = input<AlertDialogSize>()
  placement = input<ModalPlacement>()
  backdrop = input<ModalBackdrop>()
  noDismiss = input(false)
  noKeyboardDismiss = input(false)
  disableAnimation = input(false)

  openChange = output<boolean>()

  private umAlertDialog = viewChild<ElementRef<HTMLElement>>('umAlertDialog')

  constructor() {
    afterNextRender(() => {
      const el = this.umAlertDialog()?.nativeElement
      if (!el) return

      el.addEventListener('um-open-change', (e: Event) => {
        const detail = (e as CustomEvent).detail
        this.open.set(detail.open)
        this.openChange.emit(detail.open)
      })
    })
  }
}

@Component({
  selector: 'um-alert-dlg-header',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-alert-dialog-header>
      <ng-content />
    </um-alert-dialog-header>
  `,
})
export class UmAlertDialogHeader {}

@Component({
  selector: 'um-alert-dlg-heading',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-alert-dialog-heading>
      <ng-content />
    </um-alert-dialog-heading>
  `,
})
export class UmAlertDialogHeading {}

@Component({
  selector: 'um-alert-dlg-body',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-alert-dialog-body>
      <ng-content />
    </um-alert-dialog-body>
  `,
})
export class UmAlertDialogBody {}

@Component({
  selector: 'um-alert-dlg-footer',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-alert-dialog-footer>
      <ng-content />
    </um-alert-dialog-footer>
  `,
})
export class UmAlertDialogFooter {}

@Component({
  selector: 'um-alert-dlg-icon',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-alert-dialog-icon [attr.status]="status()">
      <ng-content />
    </um-alert-dialog-icon>
  `,
})
export class UmAlertDialogIcon {
  status = input<SemanticColor>()
}
