import { afterEach, expect, it, vi } from 'vitest'
import { bindHotkey } from '../hotkey.js'

let stop: (() => void) | undefined
afterEach(() => {
  stop?.()
  stop = undefined
  document.body.replaceChildren()
  vi.unstubAllGlobals()
})
function press(init: KeyboardEventInit, target: EventTarget = document.body) {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, composed: true, ...init })
  target.dispatchEvent(event)
  return event
}

it.each([['MacIntel', 'metaKey', 'ctrlKey'], ['Win32', 'ctrlKey', 'metaKey']] as const)('maps mod for %s', (platform, right, wrong) => {
  vi.stubGlobal('navigator', { platform, userAgent: '' })
  const listener = vi.fn()
  stop = bindHotkey('mod+k', listener)
  press({ key: 'k', [wrong]: true })
  press({ key: 'k', [right]: true, shiftKey: true })
  expect(listener).not.toHaveBeenCalled()
  expect(press({ key: 'k', [right]: true }).defaultPrevented).toBe(true)
  expect(listener).toHaveBeenCalledOnce()
})

it('uses the physical key on a Ukrainian layout but the produced letter on Latin layouts', () => {
  const listener = vi.fn()
  stop = bindHotkey('ctrl+k', listener)
  press({ key: 'л', code: 'KeyK', ctrlKey: true })
  expect(listener).toHaveBeenCalledOnce()
  press({ key: 't', code: 'KeyK', ctrlKey: true })
  expect(listener).toHaveBeenCalledOnce()
})

it('leaves typing alone, except for Escape and explicit opt-in', () => {
  const input = document.createElement('input')
  document.body.append(input)
  const help = vi.fn(), escape = vi.fn()
  const cleanups = [bindHotkey('?', help), bindHotkey('escape', escape)]
  stop = () => cleanups.forEach(cleanup => cleanup())
  expect(press({ key: '?', shiftKey: true }, input).defaultPrevented).toBe(false)
  press({ key: 'Escape' }, input)
  expect(help).not.toHaveBeenCalled()
  expect(escape).toHaveBeenCalledOnce()
  press({ key: '?', shiftKey: true })
  expect(help).toHaveBeenCalledOnce()
  cleanups.push(bindHotkey('?', help, { allowInInput: true }))
  press({ key: '?', shiftKey: true }, input)
  expect(help).toHaveBeenCalledTimes(2)
})

it('ignores handled, composing, repeated and disabled key presses', () => {
  let disabled = false
  const listener = vi.fn()
  stop = bindHotkey('escape', listener, { disabled: () => disabled })
  const handled = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
  handled.preventDefault()
  document.body.dispatchEvent(handled)
  press({ key: 'Escape', isComposing: true })
  press({ key: 'Escape', repeat: true })
  disabled = true
  press({ key: 'Escape' })
  expect(listener).not.toHaveBeenCalled()
  disabled = false
  press({ key: 'Escape' })
  expect(listener).toHaveBeenCalledOnce()
})
