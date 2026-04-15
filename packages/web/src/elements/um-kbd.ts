import '@umstack/core/css/kbd'
import type { KbdKey } from '@umstack/core'

const symbols: Record<KbdKey, string> = {
  command: '\u2318',
  shift: '\u21E7',
  ctrl: '\u2303',
  option: '\u2325',
  enter: '\u21B5',
  delete: '\u232B',
  escape: '\u238B',
  tab: '\u21E5',
  capslock: '\u21EA',
  up: '\u2191',
  right: '\u2192',
  down: '\u2193',
  left: '\u2190',
  pageup: '\u21DE',
  pagedown: '\u21DF',
  home: '\u2196',
  end: '\u2198',
  help: '?',
  space: '\u2423',
}

const labels: Record<KbdKey, string> = {
  command: 'Command',
  shift: 'Shift',
  ctrl: 'Control',
  option: 'Option',
  enter: 'Enter',
  delete: 'Delete',
  escape: 'Escape',
  tab: 'Tab',
  capslock: 'Caps Lock',
  up: 'Up',
  right: 'Right',
  down: 'Down',
  left: 'Left',
  pageup: 'Page Up',
  pagedown: 'Page Down',
  home: 'Home',
  end: 'End',
  help: 'Help',
  space: 'Space',
}

export class UmKbd extends HTMLElement {
  static observedAttributes = ['size', 'keys']

  private _el: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._buildDom()
  }

  private _buildDom() {
    const el = document.createElement('kbd')
    el.className = 'kbd'

    // Add key symbols
    const keysAttr = this.getAttribute('keys')
    if (keysAttr) {
      const keys = keysAttr.split(',').map((k) => k.trim()) as KbdKey[]
      for (const key of keys) {
        if (symbols[key]) {
          const abbr = document.createElement('abbr')
          abbr.className = 'kbd-abbr'
          abbr.title = labels[key]
          abbr.textContent = symbols[key]
          el.appendChild(abbr)
        }
      }
    }

    // Move text/children (non-inner-element) into a span
    const oldEl = this._el
    const source = oldEl || this
    const childNodes = Array.from(source.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.tagName.toLowerCase() === 'kbd' && n.classList.contains('kbd'))
    )
    if (oldEl) {
      // Get non-abbr children from old inner element
      const textChildren = Array.from(oldEl.childNodes).filter(
        (n) => !(n instanceof HTMLElement && n.classList.contains('kbd-abbr'))
      )
      if (textChildren.length > 0) {
        const span = document.createElement('span')
        for (const child of textChildren) {
          span.appendChild(child)
        }
        el.appendChild(span)
      }
    } else {
      if (childNodes.length > 0) {
        const span = document.createElement('span')
        for (const child of childNodes) {
          span.appendChild(child)
        }
        el.appendChild(span)
      }
    }

    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!

    const size = this.getAttribute('size')
    if (size) {
      el.dataset.size = size
    } else {
      delete el.dataset.size
    }
  }
}
