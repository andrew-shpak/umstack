export interface HotkeyOptions {
  /** Listen on this target instead of the document. */
  target?: EventTarget
  /** Read on every key press, so a binding can be switched off without resubscribing. */
  disabled?: () => boolean
  /** Prevent the browser action for a matching key. Defaults to true. */
  preventDefault?: boolean
  /** Also run while a text field has focus. Combinations with Mod, Ctrl, Meta or Alt, and Escape, always do. */
  allowInInput?: boolean
}

interface ParsedHotkey {
  key: string
  ctrl: boolean
  meta: boolean
  alt: boolean
  shift: boolean
}

const aliases: Record<string, string> = {
  esc: 'escape', space: ' ', plus: '+', up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright',
}

const isApple = () => typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)

function parseHotkey(hotkey: string): ParsedHotkey {
  const parts = hotkey.toLowerCase().split('+').map(part => part.trim())
  const key = parts.pop() ?? ''
  const modifiers = new Set(parts)
  const mod = modifiers.has('mod')
  return {
    key: aliases[key] ?? key,
    ctrl: modifiers.has('ctrl') || (mod && !isApple()),
    meta: modifiers.has('meta') || (mod && isApple()),
    alt: modifiers.has('alt'),
    shift: modifiers.has('shift'),
  }
}

function matches(hotkey: ParsedHotkey, event: KeyboardEvent): boolean {
  if (event.ctrlKey !== hotkey.ctrl || event.metaKey !== hotkey.meta || event.altKey !== hotkey.alt) return false
  const key = event.key.toLowerCase()
  // A symbol such as "?" already implies the Shift state its layout needs.
  const symbol = hotkey.key.length === 1 && !/[a-z0-9 ]/.test(hotkey.key)
  if (!symbol && event.shiftKey !== hotkey.shift) return false
  if (key === hotkey.key) return true
  // Cyrillic and other non-Latin layouts report their own letter, so use the physical key.
  return key.length === 1 && key.charCodeAt(0) > 127 && event.code.toLowerCase() === `key${hotkey.key}`
}

function isEditable(event: Event): boolean {
  const target = event.composedPath()[0]
  if (!(target instanceof HTMLElement)) return false
  if (target instanceof HTMLInputElement) {
    return !['button', 'checkbox', 'color', 'file', 'image', 'radio', 'range', 'reset', 'submit'].includes(target.type)
  }
  return target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement
    || target.isContentEditable || target.closest('[contenteditable=""], [contenteditable="true"]') !== null
}

/** Run a listener for a combination such as `mod+k`, `shift+enter`, `escape` or `?`. Returns its cleanup. */
export function bindHotkey(hotkey: string, listener: (event: KeyboardEvent) => void, options: HotkeyOptions = {}): () => void {
  if (typeof document === 'undefined') return () => {}
  const parsed = parseHotkey(hotkey)
  const worksInInput = options.allowInInput || parsed.ctrl || parsed.meta || parsed.alt || parsed.key === 'escape'
  const target = options.target ?? document
  const onKeyDown = (value: Event) => {
    const event = value as KeyboardEvent
    if (event.defaultPrevented || event.isComposing || event.repeat || options.disabled?.()) return
    if (!matches(parsed, event) || (!worksInInput && isEditable(event))) return
    if (options.preventDefault !== false) event.preventDefault()
    listener(event)
  }
  target.addEventListener('keydown', onKeyDown)
  return () => target.removeEventListener('keydown', onKeyDown)
}
