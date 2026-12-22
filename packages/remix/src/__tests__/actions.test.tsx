import { createRoot, on } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from '../button.js'
import { Link } from '../link.js'
import { Chip } from '../chip.js'
import { Snippet } from '../snippet.js'

let root: ReturnType<typeof createRoot>
const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
afterEach(() => {
  root?.dispose()
  document.body.replaceChildren()
  vi.useRealTimers()
  vi.restoreAllMocks()
  if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard)
  else Reflect.deleteProperty(navigator, 'clipboard')
})

function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

function clipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
}

describe('Button', () => {
  it('forwards click events to the current mixin and blocks disabled and loading activation', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(<Button mix={on('click', first)}>Save</Button>)
    root.render(<Button mix={on('click', latest)}>Save</Button>)
    root.flush()
    const button = container.querySelector('button')!
    button.click()
    expect(first).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledOnce()
    expect(latest.mock.calls[0]![0]).toBeInstanceOf(MouseEvent)
    expect(latest.mock.calls[0]![0].target).toBe(button)

    root.render(<Button disabled mix={on('click', latest)}>Save</Button>)
    root.flush()
    button.click()
    expect(button.disabled).toBe(true)
    expect(latest).toHaveBeenCalledOnce()
    root.render(<Button loading mix={on('click', latest)}>Saving</Button>)
    root.flush()
    button.click()
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(container.querySelector('.btn-spinner')).not.toBeNull()
    expect(latest).toHaveBeenCalledOnce()
  })

  it('replaces link activation with a disabled button while loading and preserves spinner placement', () => {
    const container = mount(<Button href="/settings" setup={{ spinnerPlacement: 'end' }}>Settings</Button>)
    expect(container.querySelector('a')!.getAttribute('href')).toBe('/settings')
    root.render(<Button href="/settings" loading setup={{ spinnerPlacement: 'end' }} spinner={<span class="custom-spinner">Wait</span>}>Settings</Button>)
    root.flush()
    expect(container.querySelector('a')).toBeNull()
    const button = container.querySelector('button')!
    expect(button.disabled).toBe(true)
    expect(button.lastElementChild!.className).toBe('custom-spinner')
    expect(container.querySelector('.btn-spinner')).toBeNull()
  })

  it('adds one pointer ripple, ignores secondary and disabled presses, and releases its listener', () => {
    const container = mount(<Button>Press</Button>)
    const button = container.querySelector('button')!
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({ width: 120, height: 40, left: 10, top: 20 } as DOMRect)
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 1, clientX: 40, clientY: 30 }))
    expect(button.querySelector('.ripple')).toBeNull()
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 40, clientY: 30 }))
    const ripple = button.querySelector<HTMLElement>('.ripple')!
    expect(button.querySelectorAll('.ripple')).toHaveLength(1)
    expect(ripple.style.getPropertyValue('--ripple-x')).toBe('30px')
    expect(ripple.style.getPropertyValue('--ripple-y')).toBe('10px')
    ripple.dispatchEvent(new Event('animationend'))
    expect(button.querySelector('.ripple')).toBeNull()
    root.render(<Button disabled>Press</Button>)
    root.flush()
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    expect(button.querySelector('.ripple')).toBeNull()
    root.dispose()
    button.removeAttribute('disabled')
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    expect(button.querySelector('.ripple')).toBeNull()
  })
})

describe('Link', () => {
  it('removes disabled destinations and keyboard focus then restores them on rerender', () => {
    const container = mount(<Link href="/profile" disabled>Profile</Link>)
    const link = container.querySelector('a')!
    expect(link.hasAttribute('href')).toBe(false)
    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(link.tabIndex).toBe(-1)
    root.render(<Link href="/profile">Profile</Link>)
    root.flush()
    expect(link.getAttribute('href')).toBe('/profile')
    expect(link.hasAttribute('aria-disabled')).toBe(false)
    expect(link.hasAttribute('tabindex')).toBe(false)
  })

  it('uses external browsing protection and allows the anchor icon to be hidden', () => {
    const container = mount(<div>
      <Link href="https://example.com" setup={{ external: true }}>Docs</Link>
      <Link href="https://example.com" setup={{ external: true, showAnchorIcon: false }}>Hidden icon</Link>
    </div>)
    const link = container.querySelector('a')!
    expect(link.target).toBe('_blank')
    expect(link.rel).toBe('noreferrer')
    expect(link.querySelector('.link-icon')!.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelectorAll('a')[1]!.querySelector('.link-icon')).toBeNull()
  })
})

describe('Chip', () => {
  it('calls the latest close callback without submitting its parent form and removes unused controls', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(<form><Chip onClose={first}>Filter</Chip></form>)
    const submit = vi.fn((event: Event) => event.preventDefault())
    container.querySelector('form')!.addEventListener('submit', submit)
    root.render(<form><Chip onClose={latest}>Filter</Chip></form>)
    root.flush()
    const close = container.querySelector('button')!
    expect(close.type).toBe('button')
    expect(close.getAttribute('aria-label')).toBe('Close')
    close.click()
    expect(latest).toHaveBeenCalledExactlyOnceWith()
    expect(first).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()
    root.render(<form><Chip>Filter</Chip></form>)
    root.flush()
    expect(container.querySelector('button')).toBeNull()
    expect(container.querySelector('[data-closeable]')).toBeNull()
  })

  it('prevents disabled close actions including dispatched clicks', () => {
    const close = vi.fn()
    const container = mount(<Chip setup={{ disabled: true }} onClose={close}>Filter</Chip>)
    const button = container.querySelector('button')!
    expect(button.disabled).toBe(true)
    button.click()
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(close).not.toHaveBeenCalled()
  })
})

describe('Snippet', () => {
  it('copies current rendered text without its symbol and resets feedback after the latest copy', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    clipboard(writeText)
    const container = mount(<Snippet>pnpm add <strong>@umstack/remix</strong></Snippet>)
    const button = container.querySelector('button')!
    button.click()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledExactlyOnceWith('pnpm add @umstack/remix')
    expect(button.dataset.copied).toBe('true')
    vi.advanceTimersByTime(1500)
    root.render(<Snippet>pnpm update @umstack/remix</Snippet>)
    root.flush()
    button.click()
    await Promise.resolve()
    expect(writeText).toHaveBeenLastCalledWith('pnpm update @umstack/remix')
    vi.advanceTimersByTime(500)
    expect(button.dataset.copied).toBe('true')
    vi.advanceTimersByTime(1499)
    expect(button.dataset.copied).toBe('true')
    vi.advanceTimersByTime(1)
    expect(button.hasAttribute('data-copied')).toBe(false)
  })

  it('handles rejected and unavailable clipboard access without success feedback', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Clipboard denied'))
    clipboard(writeText)
    const container = mount(<Snippet>secret</Snippet>)
    const button = container.querySelector('button')!
    button.click()
    await Promise.resolve()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledExactlyOnceWith('secret')
    expect(button.hasAttribute('data-copied')).toBe(false)
    Reflect.deleteProperty(navigator, 'clipboard')
    button.click()
    await Promise.resolve()
    expect(button.hasAttribute('data-copied')).toBe(false)
  })

  it('cleans up feedback timers and ignores clipboard completion after disposal', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    clipboard(writeText)
    const container = mount(<Snippet>copy</Snippet>)
    const button = container.querySelector('button')!
    vi.advanceTimersByTime(0)
    button.click()
    await Promise.resolve()
    expect(vi.getTimerCount()).toBe(1)
    root.dispose()
    vi.advanceTimersByTime(0)
    expect(vi.getTimerCount()).toBe(0)

    let complete!: () => void
    writeText.mockImplementation(() => new Promise<void>((resolve) => { complete = resolve }))
    const nextContainer = mount(<Snippet>copy later</Snippet>)
    vi.advanceTimersByTime(0)
    const pendingButton = nextContainer.querySelector('button')!
    pendingButton.click()
    root.dispose()
    vi.advanceTimersByTime(0)
    complete()
    await Promise.resolve()
    expect(pendingButton.hasAttribute('data-copied')).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('omits copy and symbol controls when requested', () => {
    const container = mount(<Snippet setup={{ hideCopyButton: true, hideSymbol: true }}>npm install</Snippet>)
    expect(container.querySelector('button')).toBeNull()
    expect(container.querySelector('.snippet-symbol')).toBeNull()
    expect(container.querySelector('.snippet-content')!.textContent).toBe('npm install')
  })
})
