import { clampPage, pageCount, paginationControls, paginationKeyTarget, paginationTarget } from '@umstack/core'
import type { PaginationControl, PaginationOptions } from '@umstack/core'
import '@umstack/core/css/pagination'

export class UmPagination extends HTMLElement {
  static observedAttributes = ['total', 'page', 'siblings', 'boundaries', 'dots-jump', 'disabled', 'show-controls', 'loop', 'compact', 'size', 'color', 'radius', 'label']
  private _nav: HTMLElement | undefined
  private _buttons = new Map<PaginationControl['value'], HTMLButtonElement>()
  private _summary: HTMLElement | undefined
  private _getItemAriaLabel: PaginationOptions['getItemAriaLabel']

  get page(): number { return clampPage(Number(this.getAttribute('page') ?? 1), this.total) }
  set page(value: number) { this.setAttribute('page', String(clampPage(value, this.total))) }
  get total(): number { return pageCount(Number(this.getAttribute('total') ?? 1)) }
  set total(value: number) { this.setAttribute('total', String(pageCount(value))) }
  get getItemAriaLabel() { return this._getItemAriaLabel }
  set getItemAriaLabel(value: PaginationOptions['getItemAriaLabel']) {
    this._getItemAriaLabel = value
    if (this.isConnected && this._nav) this._render()
  }

  connectedCallback() {
    if (!this._nav) {
      this._nav = document.createElement('nav')
      this._nav.className = 'pagination'
      this._nav.addEventListener('click', (event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>('button[data-page]')
        if (button && !button.disabled) this._select(Number(button.dataset.page))
      })
      this._nav.addEventListener('keydown', (event) => {
        if (this.hasAttribute('disabled') || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
        const target = paginationKeyTarget(event.key, this.page, this.total, getComputedStyle(this._nav!).direction === 'rtl')
        if (target === undefined) return
        event.preventDefault()
        this._select(target)
      })
      this.replaceChildren(this._nav)
    }
    this._render()
  }

  attributeChangedCallback() { if (this.isConnected && this._nav) this._render() }

  private _focusCurrent() {
    const target = this._nav?.querySelector<HTMLButtonElement>('button[aria-current="page"]:not(:disabled)')
      ?? this._nav?.querySelector<HTMLButtonElement>('button:not(:disabled)')
    target?.focus()
  }

  private _select(value: number) {
    if (this.hasAttribute('disabled')) return
    value = paginationTarget(value, this.total, this.hasAttribute('loop'))
    if (value !== this.page) {
      this.page = value
      this._focusCurrent()
      this.dispatchEvent(new CustomEvent('um-change', { detail: { page: value }, bubbles: true, composed: true }))
    } else this._focusCurrent()
  }

  private _render() {
    const nav = this._nav!
    const page = this.page
    const focused = nav.contains(document.activeElement) ? document.activeElement as HTMLElement : undefined
    nav.setAttribute('aria-label', this.getAttribute('label') || 'Pagination')
    nav.dataset.size = this.getAttribute('size') || 'md'
    for (const name of ['color', 'radius']) {
      const value = this.getAttribute(name)
      if (value === null) delete nav.dataset[name]
      else nav.dataset[name] = value
    }
    const items = paginationControls({
      total: this.total, page,
      siblings: Number(this.getAttribute('siblings') ?? 1),
      boundaries: Number(this.getAttribute('boundaries') ?? 1),
      dotsJump: this.hasAttribute('dots-jump') ? Number(this.getAttribute('dots-jump')) : undefined,
      disabled: this.hasAttribute('disabled'), showControls: this.hasAttribute('show-controls'),
      compact: this.hasAttribute('compact'), loop: this.hasAttribute('loop'),
      getItemAriaLabel: this._getItemAriaLabel,
    })
    const nodes: HTMLElement[] = []
    const keys = new Set(items.map(item => item.value))
    for (const item of items) {
      if (this.hasAttribute('compact') && item.value === 'next') {
        if (!this._summary) {
          this._summary = document.createElement('span')
          this._summary.className = 'pagination-summary'
          this._summary.setAttribute('aria-live', 'polite')
          this._summary.setAttribute('aria-atomic', 'true')
        }
        this._summary.textContent = `${page} / ${this.total}`
        nodes.push(this._summary)
      }
      let button = this._buttons.get(item.value)
      if (!button) {
        button = document.createElement('button')
        button.type = 'button'
        button.className = 'pagination-item'
        button.dataset.control = String(item.value)
        const text = document.createElement('span')
        if (item.value === 'previous' || item.value === 'next') text.className = 'pagination-chevron'
        button.append(text)
        this._buttons.set(item.value, button)
      }
      button.firstElementChild!.textContent = item.text
      button.dataset.page = String(item.page)
      button.setAttribute('aria-label', item.label)
      if (item.selected) button.setAttribute('aria-current', 'page')
      else button.removeAttribute('aria-current')
      button.disabled = item.disabled
      nodes.push(button)
    }
    for (const [key] of this._buttons) if (!keys.has(key)) this._buttons.delete(key)
    // Retain keyed native controls so label/style changes do not discard focus.
    nodes.forEach((node, index) => {
      if (nav.children[index] !== node) nav.insertBefore(node, nav.children[index] ?? null)
    })
    while (nav.children.length > nodes.length) nav.lastElementChild!.remove()
    if (focused && (document.activeElement === document.body || document.activeElement === focused)) {
      if (!nav.contains(focused) || focused.matches(':disabled')) this._focusCurrent()
      else if (document.activeElement !== focused) focused.focus()
    }
  }
}
