import type { UmModal } from './um-modal.js'

export class UmModalHeader extends HTMLElement {
  connectedCallback() {
    this.classList.add('modal-header')
    const modal = this.closest('um-modal') as UmModal | null
    if (!this.id && modal?.headerId) {
      this.id = modal.headerId
    }
  }
}
