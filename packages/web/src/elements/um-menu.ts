import '@umstack/core/css/menu'
import { CollectionElement, CollectionItemElement, CollectionSectionElement } from './collection.js'

export class UmMenu extends CollectionElement {
  protected readonly kind = 'menu' as const
}

export class UmMenuItem extends CollectionItemElement {
  protected readonly kind = 'menu' as const
}

export class UmMenuSection extends CollectionSectionElement {
  protected readonly kind = 'menu' as const
}

export class UmMenuDivider extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild?.classList.contains('menu-divider')) return
    const divider = document.createElement('div')
    divider.className = 'menu-divider'
    divider.setAttribute('role', 'separator')
    this.replaceChildren(divider)
  }
}
