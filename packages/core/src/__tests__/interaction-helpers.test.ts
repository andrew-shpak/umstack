import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Announcer } from '../announcer.js'
import { Debouncer } from '../debounce.js'
import { observeInteractOutside } from '../interact-outside.js'
import { aspectRatioStyle, gridStyle, stackStyle } from '../layout-components.js'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => {
  document.body.replaceChildren()
  vi.useRealTimers()
})

it('ignores drags across the boundary and presses that become scrolling', () => {
  document.body.innerHTML = '<div id="panel"><button></button></div><p></p>'
  const panel = document.querySelector('#panel')!
  const inside = document.querySelector('button')!
  const outside = document.querySelector('p')!
  const listener = vi.fn()
  const stop = observeInteractOutside(() => [panel, undefined], listener)
  const fire = (type: string, target: Element) => target.dispatchEvent(new Event(type, { bubbles: true, composed: true }))
  fire('pointerdown', inside); fire('pointerup', outside)
  fire('pointerdown', outside); fire('pointerup', inside)
  fire('pointerdown', outside); fire('pointercancel', outside); fire('pointerup', outside)
  expect(listener).not.toHaveBeenCalled()
  fire('pointerdown', outside); fire('pointerup', outside)
  expect(listener).toHaveBeenCalledOnce()
  stop()
  fire('pointerdown', outside); fire('pointerup', outside)
  expect(listener).toHaveBeenCalledOnce()
})

it('flushes a pending value once and drops cancelled work', () => {
  const commit = vi.fn()
  const debouncer = new Debouncer<string>(() => 200, commit)
  debouncer.push('a')
  debouncer.push('b')
  debouncer.flush()
  vi.runAllTimers()
  expect(commit).toHaveBeenCalledExactlyOnceWith('b')
  debouncer.push('c')
  debouncer.cancel()
  vi.runAllTimers()
  expect(commit).toHaveBeenCalledOnce()
})

it('announces inside the focused modal dialog and repeats identical messages', () => {
  document.body.innerHTML = '<dialog open><button></button></dialog>'
  const announcer = new Announcer()
  announcer.announce('Saved')
  const region = document.querySelector<HTMLElement>('[data-um-announcer]')!
  expect(region.parentElement).toBe(document.body)
  vi.runAllTimers()
  expect(region.textContent).toBe('Saved')
  document.querySelector('button')!.focus()
  announcer.announce('Saved')
  expect(region.parentElement).toBe(document.querySelector('dialog'))
  expect(region.textContent).toBe('')
  vi.runAllTimers()
  expect(region.textContent).toBe('Saved')
  announcer.announce('Lost')
  announcer.dispose()
  vi.runAllTimers()
  expect(document.querySelector('[data-um-announcer]')).toBeNull()
  announcer.announce('Late')
  expect(document.querySelector('[data-um-announcer]')).toBeNull()
})

it('keeps stylesheet defaults for absent layout values and normalizes column counts', () => {
  expect(stackStyle({})).toEqual({ '--stack-gap': undefined })
  expect(gridStyle({ columns: 0.5, gap: 0 })).toEqual({ '--grid-columns': '1', '--grid-min': undefined, '--grid-gap': '0px' })
  expect(gridStyle({ columns: Number.NaN })['--grid-columns']).toBeUndefined()
  expect(aspectRatioStyle({ ratio: 1.5 })).toEqual({ '--aspect-ratio': '1.5' })
})
