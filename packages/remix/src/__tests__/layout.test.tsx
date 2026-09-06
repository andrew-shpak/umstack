import { createRoot, on, ref } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ScrollShadow } from '../scroll-shadow.js'
import { Spacer } from '../spacer.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren(); vi.unstubAllGlobals() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

describe('layout components', () => {
  it('updates numeric and CSS spacer dimensions and clears removed props', () => {
    const container = mount(<Spacer x={40} y="1.5rem" />)
    const spacer = container.querySelector<HTMLElement>('.spacer')!
    expect(spacer.style.getPropertyValue('--spacer-x')).toBe('40px')
    expect(spacer.style.getPropertyValue('--spacer-y')).toBe('1.5rem')
    root.render(<Spacer y={0} />)
    root.flush()
    expect(container.querySelector('.spacer')).toBe(spacer)
    expect(spacer.style.getPropertyValue('--spacer-x')).toBe('')
    expect(spacer.style.getPropertyValue('--spacer-y')).toBe('0px')
    expect(spacer.getAttribute('aria-hidden')).toBe('true')
  })

  it('forwards caller mixins and releases resize observations on disposal', () => {
    const disconnect = vi.fn()
    vi.stubGlobal('ResizeObserver', class { observe() {}; disconnect = disconnect })
    const click = vi.fn()
    const mounted = vi.fn()
    const container = mount(<ScrollShadow setup={{ size: 60 }} mix={[on('click', click), ref(mounted)]}>Content</ScrollShadow>)
    const scroll = container.querySelector<HTMLElement>('.scroll-shadow')!
    expect(scroll.dataset.orientation).toBe('vertical')
    expect(scroll.style.getPropertyValue('--scroll-shadow-size')).toBe('60px')
    scroll.click()
    expect(click).toHaveBeenCalledOnce()
    expect(mounted).toHaveBeenCalledOnce()
    const calls = disconnect.mock.calls.length
    root.dispose()
    expect(disconnect).toHaveBeenCalledTimes(calls + 1)
  })
})
