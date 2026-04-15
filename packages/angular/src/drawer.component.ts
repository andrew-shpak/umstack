import '@umstack/core/css/drawer'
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
import type { DrawerSize, DrawerPlacement } from '@umstack/core'

@Component({
  selector: 'um-drw',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-drawer
      #umDrawer
      [attr.open]="open() ? '' : null"
      [attr.placement]="placement()"
      [attr.size]="size()"
      [attr.no-dismiss]="noDismiss() ? '' : null"
      [attr.hide-close-button]="hideCloseButton() ? '' : null"
      [attr.disable-animation]="disableAnimation() ? '' : null"
    >
      <ng-content />
    </um-drawer>
  `,
})
export class UmDrawer {
  open = model(false)
  placement = input<DrawerPlacement>()
  size = input<DrawerSize>()
  noDismiss = input(false)
  hideCloseButton = input(false)
  disableAnimation = input(false)

  openChange = output<boolean>()

  private umDrawer = viewChild<ElementRef<HTMLElement>>('umDrawer')

  constructor() {
    afterNextRender(() => {
      const el = this.umDrawer()?.nativeElement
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
  selector: 'um-drw-header',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-drawer-header>
      <ng-content />
    </um-drawer-header>
  `,
})
export class UmDrawerHeader {}

@Component({
  selector: 'um-drw-body',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-drawer-body>
      <ng-content />
    </um-drawer-body>
  `,
})
export class UmDrawerBody {}

@Component({
  selector: 'um-drw-footer',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-drawer-footer>
      <ng-content />
    </um-drawer-footer>
  `,
})
export class UmDrawerFooter {}
