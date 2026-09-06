import type { UmModal } from './um-modal.js'

export class UmModalBody extends HTMLElement {
  connectedCallback() {
    this.classList.add('modal-body')
    const modal = this.closest('um-modal') as UmModal | null
    if (!this.id && modal?.bodyId) {
      this.id = modal.bodyId
    }
  }
}
