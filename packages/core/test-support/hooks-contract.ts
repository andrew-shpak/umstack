import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

export interface HooksHarness {
  flush(): void | Promise<void>
  destroy(): void | Promise<void>
}

/**
 * Mount one example per adapter that wires every hook to this markup:
 *
 * - `button[data-hook=toggle]` toggles a disclosure, `output[data-hook=open]` prints `true` or `false`
 * - `[data-hook=panel]` is always rendered; a press outside both it and the toggle closes the disclosure
 * - `mod+k` opens the disclosure
 * - `input[data-hook=query]` feeds a debounced value (200 ms) printed by `output[data-hook=debounced]`
 * - `button[data-hook=copy]` copies `course-42`, `output[data-hook=copy-state]` prints the copy state
 * - `[data-hook=measured]` is measured, `output[data-hook=size]` prints `<width>x<height>` (`0x0` at first)
 * - `button[data-hook=announce]` announces `Saved`
 */
export function hooksContract(name: string, mount: (host: HTMLElement) => HooksHarness | Promise<HooksHarness>) {
  describe(`${name} hooks`, () => {
    let host: HTMLElement
    let app: HooksHarness | undefined
    let resize: { callback: ResizeObserverCallback; elements: Set<Element>; disconnected: boolean }[]
    const find = <T extends HTMLElement = HTMLElement>(hook: string) => host.querySelector<T>(`[data-hook="${hook}"]`)!
    const text = (hook: string) => find(hook).textContent
    const press = async (target: Element) => {
      target.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }))
      target.dispatchEvent(new Event('pointerup', { bubbles: true, composed: true }))
      if (target instanceof HTMLElement) target.click()
      await app!.flush()
    }
    const advance = async (ms: number) => {
      await vi.advanceTimersByTimeAsync(ms)
      await app!.flush()
    }

    beforeEach(async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      resize = []
      vi.stubGlobal('ResizeObserver', class {
        private record
        constructor(callback: ResizeObserverCallback) {
          this.record = { callback, elements: new Set<Element>(), disconnected: false }
          resize.push(this.record)
        }
        observe(element: Element) { this.record.elements.add(element) }
        unobserve(element: Element) { this.record.elements.delete(element) }
        disconnect() { this.record.disconnected = true; this.record.elements.clear() }
      })
      host = document.createElement('div')
      document.body.append(host)
      app = await mount(host)
      await app.flush()
    })
    afterEach(async () => {
      await app?.destroy()
      app = undefined
      document.body.replaceChildren()
      vi.unstubAllGlobals()
      vi.useRealTimers()
    })

    it('toggles a disclosure from its trigger and closes it only from outside', async () => {
      expect(text('open')).toBe('false')
      await press(find('toggle'))
      expect(text('open')).toBe('true')
      await press(find('panel'))
      expect(text('open')).toBe('true')
      await press(document.body)
      expect(text('open')).toBe('false')
      await press(find('toggle'))
      await press(find('toggle'))
      expect(text('open')).toBe('false')
    })

    it('opens from the keyboard until the owner unmounts', async () => {
      const shortcut = () => {
        const event = new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true })
        document.body.dispatchEvent(event)
        return event.defaultPrevented
      }
      expect(shortcut()).toBe(true)
      await app!.flush()
      expect(text('open')).toBe('true')
      await app!.destroy()
      app = undefined
      expect(shortcut()).toBe(false)
    })

    it('publishes only the last query after typing pauses', async () => {
      const query = find<HTMLInputElement>('query')
      const type = async (value: string) => {
        query.value = value
        query.dispatchEvent(new Event('input', { bubbles: true }))
        await app!.flush()
      }
      await type('ky')
      await advance(150)
      await type('kyiv')
      await advance(150)
      expect(text('debounced')).toBe('')
      await advance(50)
      expect(text('debounced')).toBe('kyiv')
    })

    it('reports clipboard success and returns to idle', async () => {
      const writeText = vi.fn(async () => {})
      vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
      expect(text('copy-state')).toBe('idle')
      find('copy').click()
      await advance(0)
      expect(writeText).toHaveBeenCalledExactlyOnceWith('course-42')
      expect(text('copy-state')).toBe('copied')
      await advance(2000)
      expect(text('copy-state')).toBe('idle')
    })

    it('tracks the measured element and stops observing on unmount', async () => {
      const measured = find('measured')
      const record = resize.find(entry => entry.elements.has(measured))!
      expect(text('size')).toBe('0x0')
      record.callback([{ target: measured, borderBoxSize: [{ inlineSize: 320, blockSize: 48 }] } as unknown as ResizeObserverEntry], {} as ResizeObserver)
      await app!.flush()
      expect(text('size')).toBe('320x48')
      await app!.destroy()
      app = undefined
      expect(resize.every(entry => entry.disconnected)).toBe(true)
    })

    it('announces a status message and removes its live region on unmount', async () => {
      find('announce').click()
      await advance(100)
      expect(document.querySelector('[data-um-announcer="polite"][role="status"]')?.textContent).toBe('Saved')
      await app!.destroy()
      app = undefined
      expect(document.querySelector('[data-um-announcer]')).toBeNull()
    })
  })
}
