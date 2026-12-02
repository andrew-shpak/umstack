import { afterEach, describe, expect, it, vi } from 'vitest'

export interface SnippetHarness {
  container: HTMLElement
  flush: () => Promise<void>
  destroy: () => void | Promise<void>
}

/** Snippet copy feedback must survive clipboard failures and repeated presses in every adapter. */
export function snippetContract(name: string, mount: (text: string) => Promise<SnippetHarness>) {
  describe(`${name} Snippet copy`, () => {
    let app: SnippetHarness | undefined
    afterEach(async () => {
      await app?.destroy()
      app = undefined
      document.body.replaceChildren()
      vi.useRealTimers()
      vi.unstubAllGlobals()
    })
    const button = () => app!.container.querySelector<HTMLButtonElement>('.snippet-copy')!
    const press = async () => {
      button().click()
      await app!.flush()
    }

    it('keeps the copy control usable when clipboard access is denied or unavailable', async () => {
      const writeText = vi.fn().mockRejectedValue(new Error('Clipboard access denied'))
      vi.stubGlobal('navigator', { clipboard: { writeText } })
      app = await mount('npm install')
      await press()
      expect(writeText).toHaveBeenCalledWith('npm install')
      expect(button().hasAttribute('data-copied')).toBe(false)
      vi.stubGlobal('navigator', {})
      await press()
      expect(button().hasAttribute('data-copied')).toBe(false)
    })

    it('restarts the copied feedback on each successful copy', async () => {
      vi.useFakeTimers()
      vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } })
      app = await mount('npm install')
      await press()
      expect(button().getAttribute('data-copied')).toBe('true')
      await vi.advanceTimersByTimeAsync(1500)
      await press()
      // The first press's reset would fire here, 2000 ms after it.
      await vi.advanceTimersByTimeAsync(1000)
      await app.flush()
      expect(button().getAttribute('data-copied')).toBe('true')
      await vi.advanceTimersByTimeAsync(1000)
      await app.flush()
      expect(button().hasAttribute('data-copied')).toBe(false)
    })
  })
}
