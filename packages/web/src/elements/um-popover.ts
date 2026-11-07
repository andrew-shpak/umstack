import '@umstack/core/css/popover'
import '@umstack/core/css/button'

let popoverCounter = 0

export interface OverlayTriggerOptions {
  /** Class applied to the trigger wrapper (`popover-trigger`, `dropdown-trigger`). */
  className: string
  /** Popup element the trigger controls. */
  popup: HTMLElement
  /** Value for `aria-haspopup` on the resolved invoker. */
  hasPopup: () => string
  /** Whether the owning element is controlled (`open` attribute present). */
  controlled: () => boolean
  /** Asked to flip the open state in controlled mode. */
  requestToggle: () => void
  /** Id given to an invoker that has none, so the popup can reference it. */
  fallbackId?: string
}

function isInteractive(nodes: Node[]): boolean {
  return nodes.some((node) => node instanceof Element
    && (node.localName === 'button' || node.localName.includes('-') || node.querySelector('button') !== null))
}

/**
 * Owns the authored trigger of a popover-like element. Interactive authored
 * triggers (a native button or a custom element that renders one) stay the
 * native invoker inside a non-interactive wrapper, so the browser keeps its
 * popovertarget activation, light-dismiss and implicit anchoring. Plain content
 * is wrapped in a native button. Wiring is re-applied whenever the trigger
 * subtree is re-rendered (for example `um-button` replacing its inner button).
 */
export class OverlayTrigger {
  readonly wrapper: HTMLElement
  private _invoker: HTMLElement | null = null
  private _assignedId = false
  private _observer: MutationObserver
  private _options: OverlayTriggerOptions

  constructor(nodes: Node[], options: OverlayTriggerOptions) {
    this._options = options
    const wrapsNativeInvoker = isInteractive(nodes)
    this.wrapper = document.createElement(wrapsNativeInvoker ? 'span' : 'button')
    if (this.wrapper instanceof HTMLButtonElement) this.wrapper.type = 'button'
    this.wrapper.className = options.className
    if (this.wrapper instanceof HTMLButtonElement) {
      this.wrapper.classList.add('btn')
      this.wrapper.dataset.variant = 'flat'
      this.wrapper.dataset.color = 'default'
    }
    this.wrapper.append(...nodes)
    this.wrapper.addEventListener('click', (event) => {
      const invoker = this._invoker
      if (!invoker || !(event.target instanceof Node) || !invoker.contains(event.target)) {
        // No native invoker could be resolved (non-button custom element).
        if (!invoker && !options.controlled()) {
          try { options.popup.togglePopover() } catch { /* popover API not supported */ }
        } else if (!invoker) {
          options.requestToggle()
        }
        return
      }
      if (!options.controlled()) return
      event.preventDefault()
      options.requestToggle()
    })
    this._observer = new MutationObserver(() => this.sync())
  }

  get invoker() { return this._invoker }

  connect() {
    this._observer.observe(this.wrapper, { childList: true, subtree: true })
    this.sync()
  }

  disconnect() {
    this._observer.disconnect()
  }

  /** Re-resolves the invoker and applies popover/ARIA wiring to it. */
  sync() {
    const { popup, controlled, hasPopup, fallbackId } = this._options
    const next = this.wrapper instanceof HTMLButtonElement
      ? this.wrapper
      : this.wrapper.querySelector<HTMLElement>('button')
    if (next !== this._invoker) this._release()
    this._invoker = next
    if (!next) return

    const isOpen = popup.matches(':popover-open')
    if (controlled()) next.removeAttribute('popovertarget')
    else next.setAttribute('popovertarget', popup.id)
    next.setAttribute('aria-controls', popup.id)
    next.setAttribute('aria-haspopup', hasPopup())
    next.setAttribute('aria-expanded', String(isOpen))
    if (isOpen) next.setAttribute('data-open', 'true')
    else next.removeAttribute('data-open')
    if (!next.id && fallbackId) {
      next.id = fallbackId
      this._assignedId = true
    }
  }

  private _release() {
    const previous = this._invoker
    if (!previous) return
    for (const name of ['popovertarget', 'aria-controls', 'aria-haspopup', 'aria-expanded', 'data-open']) {
      previous.removeAttribute(name)
    }
    if (this._assignedId) previous.removeAttribute('id')
    this._assignedId = false
  }
}

/**
 * Listens for Escape and outside pointerdown while a controlled overlay is open,
 * since a `popover="manual"` element gets no native light dismiss.
 */
export class ControlledDismiss {
  private _abort: AbortController | null = null

  constructor(private _host: HTMLElement, private _requestClose: () => void) {}

  update(active: boolean) {
    if (active === (this._abort !== null)) return
    if (!active) {
      this._abort?.abort()
      this._abort = null
      return
    }
    this._abort = new AbortController()
    const { signal } = this._abort
    const doc = this._host.ownerDocument
    doc.addEventListener('pointerdown', (event) => {
      if (event.target instanceof Node && this._host.contains(event.target)) return
      this._requestClose()
    }, { capture: true, signal })
    doc.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      this._requestClose()
    }, { signal })
  }
}

export function showPopup(popup: HTMLElement, source: HTMLElement | null) {
  try {
    if (popup.matches(':popover-open')) return
    // `source` gives manual popovers the same implicit anchor as popovertarget.
    if (source) popup.showPopover({ source } as ShowPopoverOptions)
    else popup.showPopover()
  } catch { /* popover API not supported */ }
}

export function hidePopup(popup: HTMLElement) {
  try {
    if (popup.matches(':popover-open')) popup.hidePopover()
  } catch { /* popover API not supported */ }
}

interface ShowPopoverOptions { source?: HTMLElement }

export class UmPopover extends HTMLElement {
  static observedAttributes = [
    'open', 'placement', 'show-arrow', 'role', 'disable-animation',
  ]

  private _popoverEl: HTMLElement | null = null
  private _trigger: OverlayTrigger | null = null
  private _dismiss = new ControlledDismiss(this, () => this._emit(false))
  private _defaultId: string

  constructor() {
    super()
    this._defaultId = `um-popover-${popoverCounter++}`
  }

  connectedCallback() {
    if (!this._popoverEl) this._build()
    this._trigger!.connect()
    this._patch()
  }

  disconnectedCallback() {
    this._trigger?.disconnect()
    this._dismiss.update(false)
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null) {
    if (!this.isConnected || !this._popoverEl) return
    if (name === 'open' && newValue == null) hidePopup(this._popoverEl)
    this._patch()
  }

  private get _controlled() { return this.hasAttribute('open') }

  private _emit(open: boolean) {
    this.dispatchEvent(new CustomEvent('um-open-change', {
      detail: { open },
      bubbles: true,
      composed: true,
    }))
  }

  /** Captures authored children exactly once: `[slot=trigger]` or the first element is the trigger. */
  private _build() {
    const authored = Array.from(this.childNodes)
    const triggerEl = authored.find((n): n is Element => n instanceof Element && n.getAttribute('slot') === 'trigger')
      ?? authored.find((n): n is Element => n instanceof Element)
    const content = authored.filter((n) => n !== triggerEl)

    const popup = document.createElement('div')
    popup.id = this.id ? `${this.id}-popover` : this._defaultId
    popup.className = 'popover'
    popup.append(...content)
    popup.addEventListener('toggle', (e) => {
      const nextOpen = (e as ToggleEvent).newState === 'open'
      this._trigger?.sync()
      this._dismiss.update(nextOpen && this._controlled)
      this._emit(nextOpen)
    })
    this._popoverEl = popup

    this._trigger = new OverlayTrigger(triggerEl ? [triggerEl] : [], {
      className: 'popover-trigger',
      popup,
      hasPopup: () => this.getAttribute('role') || 'dialog',
      controlled: () => this._controlled,
      requestToggle: () => this._emit(!this.hasAttribute('open')),
    })
    this.replaceChildren(this._trigger.wrapper, popup)
  }

  /** Applies attributes to the existing elements without touching authored nodes. */
  private _patch() {
    const popup = this._popoverEl!
    const controlled = this._controlled
    const mode = controlled ? 'manual' : 'auto'
    if (popup.getAttribute('popover') !== mode) popup.setAttribute('popover', mode)
    popup.setAttribute('role', this.getAttribute('role') || 'dialog')
    popup.dataset.placement = this.getAttribute('placement') || 'bottom'
    popup.toggleAttribute('data-disable-animation', this.hasAttribute('disable-animation'))

    let arrow = popup.querySelector(':scope > .popover-arrow')
    if (this.hasAttribute('show-arrow') && !arrow) {
      arrow = document.createElement('span')
      arrow.className = 'popover-arrow'
      arrow.setAttribute('aria-hidden', 'true')
      popup.prepend(arrow)
    } else if (!this.hasAttribute('show-arrow')) {
      arrow?.remove()
    }

    if (controlled) showPopup(popup, this._trigger!.invoker)
    this._trigger!.sync()
    this._dismiss.update(controlled && popup.matches(':popover-open'))
  }
}
