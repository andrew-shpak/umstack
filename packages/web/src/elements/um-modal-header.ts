export class UmModalHeader extends HTMLElement {
  connectedCallback() {
    this.className = 'modal-header'
    const modal = this.closest('um-modal') as any
    if (modal?.headerId) {
      this.id = modal.headerId
    }
  }
}
