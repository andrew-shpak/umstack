export class UmModalBody extends HTMLElement {
  connectedCallback() {
    this.className = 'modal-body'
    const modal = this.closest('um-modal') as any
    if (modal?.bodyId) {
      this.id = modal.bodyId
    }
  }
}
