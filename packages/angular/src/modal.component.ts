import '@umstack/core/css/modal'
import {
  Component,
  input,
  model,
  viewChild,
} from '@angular/core'
import type { ElementRef, OutputRef } from '@angular/core'
import type {
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
  Shadow,
} from '@umstack/core'
import { bindDialog } from './dialog-binding.js'

@Component({
  selector: 'um-mdl',
  standalone: true,
  template: `
    <dialog
      #dialogEl
      class="modal"
      [attr.data-size]="size() ?? 'md'"
      [attr.data-radius]="radius() ?? 'lg'"
      [attr.data-placement]="placement() ?? 'auto'"
      [attr.data-shadow]="shadow() ?? 'lg'"
      [attr.data-backdrop]="backdrop() ?? 'opaque'"
      [attr.data-scroll-behavior]="scrollBehavior() ?? 'normal'"
      [attr.data-dismissable]="noDismiss() ? null : ''"
      [attr.data-has-close-button]="hideCloseButton() ? null : 'true'"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <button type="button" class="modal-close-btn" aria-label="Close" data-dialog-close [hidden]="hideCloseButton()">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
      <ng-content />
    </dialog>
  `,
})
export class UmModal {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  readonly open = model(false)
  readonly openChange: OutputRef<boolean> = this.open
  size = input<ModalSize>()
  radius = input<ModalRadius>()
  placement = input<ModalPlacement>()
  shadow = input<Shadow>()
  backdrop = input<ModalBackdrop>()
  scrollBehavior = input<ModalScrollBehavior>()
  noDismiss = input(false)
  noKeyboardDismiss = input(false)
  hideCloseButton = input(false)
  disableAnimation = input(false)

  private readonly dialogEl = viewChild.required<ElementRef<HTMLDialogElement>>('dialogEl')

  constructor() {
    bindDialog(this.dialogEl, this.open, () => ({
      dismissable: !this.noDismiss(),
      keyboardDismissDisabled: this.noKeyboardDismiss(),
      label: this.ariaLabel(),
      labelledBy: this.ariaLabelledby(),
      describedBy: this.ariaDescribedby(),
      headingSelector: '.modal-header',
      bodySelector: '.modal-body',
    }))
  }
}
