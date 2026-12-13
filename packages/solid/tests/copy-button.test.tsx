import { render } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CopyButton } from '../src/copy-button.js'

let dispose: (() => void) | undefined

afterEach(() => {
  dispose?.()
  dispose = undefined
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

describe('CopyButton', () => {
  it('mounts with merged reactive props without untracked-read diagnostics and syncs prop changes', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const container = document.createElement('div')
    document.body.append(container)

    const [extra, setExtra] = createSignal<{ disabled?: boolean; text?: string }>({ disabled: false })
    dispose = render(() => <CopyButton text="initial" {...extra()} />, container)

    const button = container.querySelector('button')!
    expect(button.disabled).toBe(false)
    expect(warn).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()

    setExtra({ disabled: true })
    flush()
    expect(button.disabled).toBe(true)

    setExtra({ disabled: false, text: '' })
    flush()
    expect(button.disabled).toBe(true)

    setExtra({ disabled: false, text: 'updated' })
    flush()
    expect(button.disabled).toBe(false)
  })
})
