import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { NumberInput } from '../src/number-input.js'
import { Textarea } from '../src/textarea.js'
import { Slider } from '../src/slider.js'
import { Select } from '../src/select.js'
import { Button } from '../src/button.js'
import { UmButton } from '../../web/src/elements/um-button.js'

customElements.define('um-button', UmButton)
beforeEach(() => { (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true })
afterEach(() => document.body.replaceChildren())

it.each([NumberInput, Textarea, Slider, Select])('labels the native field and keeps author descriptions', async Component => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(<Component label="Quantity" aria-describedby="external-help" />))
    const input = container.querySelector('input, textarea, select')!
    expect(container.querySelector('label')!.htmlFor).toBe(input.id)
    expect(input.id).not.toBe('')
    expect(input.getAttribute('aria-describedby')).toContain('external-help')
  } finally { await act(() => root.unmount()) }
})

it('forwards an icon-only button name through the custom-element boundary', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(<Button iconOnly aria-label="Save document">✓</Button>))
    expect(container.querySelector('button')!.getAttribute('aria-label')).toBe('Save document')
    await act(() => root.render(<Button iconOnly aria-label="Save again">✓</Button>))
    expect(container.querySelector('button')!.getAttribute('aria-label')).toBe('Save again')
  } finally { await act(() => root.unmount()) }
})

it('describes the tooltip trigger and cleans it up when disabled', async () => {
  const { Tooltip } = await import('../src/tooltip.js')
  const container = document.createElement('div'); document.body.append(container)
  const root = createRoot(container)
  try {
    await act(() => root.render(<Tooltip content="Extra help"><button aria-describedby="help">Save</button></Tooltip>))
    const button = container.querySelector('button')!
    const id = container.querySelector('[role="tooltip"]')!.id
    expect(button.getAttribute('aria-describedby')).toBe(`help ${id}`)
    await act(() => root.render(<Tooltip content="Extra help" isDisabled><button aria-describedby="help">Save</button></Tooltip>))
    expect(button.getAttribute('aria-describedby')).toBe('help')
  } finally { await act(() => root.unmount()) }
})
