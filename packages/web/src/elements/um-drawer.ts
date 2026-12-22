import '@umstack/core/css/drawer'
import { UmDialogBase } from './dialog.js'

export class UmDrawer extends UmDialogBase {
  protected override get kind(): 'drawer' { return 'drawer' }
}

export class UmDrawerHeader extends HTMLElement {
  connectedCallback() {
    this.classList.add('drawer-header')
    const drawer = this.closest('um-drawer') as UmDrawer | null
    if (!this.id && drawer?.headerId) {
      this.id = drawer.headerId
    }
  }
}

export class UmDrawerBody extends HTMLElement {
  connectedCallback() {
    this.classList.add('drawer-body')
    const drawer = this.closest('um-drawer') as UmDrawer | null
    if (!this.id && drawer?.bodyId) {
      this.id = drawer.bodyId
    }
  }
}

export class UmDrawerFooter extends HTMLElement {
  connectedCallback() {
    this.classList.add('drawer-footer')
  }
}
