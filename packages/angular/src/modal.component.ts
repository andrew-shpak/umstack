import '@umstack/core/css/modal'
import '@umstack/core/css/modal'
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
import type {
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
  Shadow,
} from '@umstack/core'

@Component({
  selector: 'um-mdl',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-modal
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
      #umModal
      [attr.open]="open() ? '' : null"
      [attr.size]="size()"
      [attr.radius]="radius()"
      [attr.placement]="placement()"
      [attr.shadow]="shadow()"
      [attr.backdrop]="backdrop()"
      [attr.scroll-behavior]="scrollBehavior()"
      [attr.no-dismiss]="noDismiss() ? '' : null"
      [attr.no-keyboard-dismiss]="noKeyboardDismiss() ? '' : null"
      [attr.hide-close-button]="hideCloseButton() ? '' : null"
      [attr.disable-animation]="disableAnimation() ? '' : null"
    >
      <ng-content />
    </um-modal>
  `,
})
export class UmModal {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  open = model(false)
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

  openChange = output<boolean>()

  private umModal = viewChild<ElementRef<HTMLElement>>('umModal')

  constructor() {
    afterNextRender(() => {
      const el = this.umModal()?.nativeElement
      if (!el) return

      el.addEventListener('um-open-change', (e: Event) => {
        const detail = (e as CustomEvent).detail
        this.open.set(detail.open)
        this.openChange.emit(detail.open)
      })
    })
  }
}
