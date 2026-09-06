import { clampPage, pageCount, paginationItems } from '@umstack/core'
import '@umstack/core/css/pagination'

export class UmPagination extends HTMLElement {
  static observedAttributes = ['total', 'page', 'siblings', 'boundaries', 'disabled', 'show-controls', 'loop', 'compact', 'size', 'label']
  private _nav: HTMLElement | undefined

  get page(): number { return clampPage(Number(this.getAttribute('page') ?? 1), this.total) }
  set page(value: number) { this.setAttribute('page', String(clampPage(value, this.total))) }
  get total(): number { return pageCount(Number(this.getAttribute('total') ?? 1)) }
  set total(value: number) { this.setAttribute('total', String(pageCount(value))) }

  connectedCallback() {
    if (!this._nav) {
      this._nav = document.createElement('nav')
      this._nav.className = 'pagination'
      this._nav.addEventListener('click', (event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>('button[data-page]')
        if (button && !button.disabled) this._select(Number(button.dataset.page))
      })
      this._nav.addEventListener('keydown', (event) => {
        if (this.hasAttribute('disabled')) return
        const rtl = getComputedStyle(this._nav!).direction === 'rtl'
        const step = rtl ? -1 : 1
        const target = event.key === 'Home' ? 1 : event.key === 'End' ? this.total
          : event.key === 'ArrowRight' ? this.page + step : event.key === 'ArrowLeft' ? this.page - step : undefined
        if (target === undefined) return
        event.preventDefault()
        this._select(target)
      })
      this.replaceChildren(this._nav)
    }
    this._render()
  }

  attributeChangedCallback() { if (this.isConnected && this._nav) this._render() }

  private _select(value: number) {
    if (this.hasAttribute('disabled')) return
    if (this.hasAttribute('loop')) value = ((value - 1) % this.total + this.total) % this.total + 1
    value = clampPage(value, this.total)
    if (value === this.page) return
    this.page = value
    this._nav?.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus()
    this.dispatchEvent(new CustomEvent('um-change', { detail: { page: value }, bubbles: true, composed: true }))
  }

  private _render() {
    const nav = this._nav!
    const page = this.page
    const disabled = this.hasAttribute('disabled')
    nav.setAttribute('aria-label', this.getAttribute('label') || 'Pagination')
    nav.dataset.size = this.getAttribute('size') || 'md'
    const button = (value: number, label: string, text: string, blocked = false, current = false) => {
      const node = document.createElement('button')
      node.type = 'button'
      node.className = 'pagination-item'
      node.textContent = text
      node.dataset.page = String(value)
      node.setAttribute('aria-label', label)
      if (current) node.setAttribute('aria-current', 'page')
      node.disabled = disabled || blocked
      return node
    }
    const nodes: HTMLElement[] = []
    const controls = this.hasAttribute('show-controls') || this.hasAttribute('compact')
    const loop = this.hasAttribute('loop')
    if (controls) nodes.push(button(page - 1, 'Previous page', '‹', !loop && page === 1))
    if (this.hasAttribute('compact')) {
      const summary = document.createElement('span')
      summary.className = 'pagination-summary'
      summary.setAttribute('aria-live', 'polite')
      summary.textContent = `${page} / ${this.total}`
      nodes.push(summary)
    } else {
      for (const item of paginationItems(this.total, page, Number(this.getAttribute('siblings') ?? 1), Number(this.getAttribute('boundaries') ?? 1))) {
        if (typeof item === 'number') nodes.push(button(item, `Page ${item}`, String(item), false, page === item))
        else nodes.push(button(page + (item === 'start-ellipsis' ? -5 : 5), item === 'start-ellipsis' ? 'Jump backward' : 'Jump forward', '…'))
      }
    }
    if (controls) nodes.push(button(page + 1, 'Next page', '›', !loop && page === this.total))
    const focusedLabel = nav.contains(document.activeElement) ? document.activeElement?.getAttribute('aria-label') : undefined
    nav.replaceChildren(...nodes)
    if (focusedLabel) nodes.find(node => node.getAttribute('aria-label') === focusedLabel && !(node as HTMLButtonElement).disabled)?.focus()
  }
}
