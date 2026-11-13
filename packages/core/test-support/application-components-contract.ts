import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CopyButtonOptions } from '../src/application-components.js'
import type { SearchInputConfiguration } from '../src/search-input.js'
import type { StepperOptions } from '../src/stepper.js'

export interface ApplicationOptions {
  search?: SearchInputConfiguration
  copy?: Partial<CopyButtonOptions>
  stepper?: StepperOptions
  disabledLink?: boolean
}
export interface ApplicationHarness {
  container: HTMLElement
  update: (options: ApplicationOptions) => Promise<void>
  flush: () => Promise<void>
  destroy: () => void | Promise<void>
}

/** Exercises shipped markup and each framework's actual lifecycle, using the same assertions. */
export function applicationComponentsContract(
  name: string,
  mount: (options: ApplicationOptions) => Promise<ApplicationHarness>,
) {
  describe(`${name} application components`, () => {
    let app: ApplicationHarness | undefined
    afterEach(async () => {
      await app?.destroy()
      app = undefined
      document.body.replaceChildren()
      vi.useRealTimers()
      vi.unstubAllGlobals()
    })
    const start = async (options: ApplicationOptions = {}) =>
      (app = await mount(options))
    const input = () =>
      app!.container.querySelector<HTMLInputElement>('input[type=search]')!
    const type = async (value: string) => {
      input().value = value
      input().dispatchEvent(new Event('input', { bubbles: true }))
      await app!.flush()
    }

    it('labels empty collections and metrics and guards disabled navigation', async () => {
      await start({ disabledLink: true })
      const empty = app!.container.querySelector('.empty-state')!
      expect(
        app!.container.querySelector(
          '#' + empty.getAttribute('aria-labelledby'),
        )?.textContent,
      ).toBe('No courses')
      expect(app!.container.querySelector('.stat-value')?.textContent).toBe(
        '42',
      )
      expect(
        app!.container.querySelector('.stat-trend')?.textContent,
      ).toContain('Increasing:')
      const link = app!.container.querySelector<HTMLAnchorElement>('.nav-link')!
      expect(link.hasAttribute('href')).toBe(false)
      const event = new MouseEvent('click', { bubbles: true, cancelable: true })
      link.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
      await app!.update({ disabledLink: false })
      expect(link.getAttribute('href')).toBe('/courses')
      expect(link.getAttribute('aria-current')).toBe('page')
    })
    it('debounces current search callbacks and retains the input and native form value', async () => {
      vi.useFakeTimers()
      const onSearch = vi.fn(),
        onValueChange = vi.fn(),
        later = vi.fn()
      await start({
        search: {
          defaultValue: 'initial',
          onSearch,
          onValueChange,
          debounceMs: 25,
        },
      })
      const field = input()
      await type('next')
      await app!.update({
        search: {
          defaultValue: 'initial',
          onSearch: later,
          onValueChange,
          debounceMs: 25,
        },
      })
      expect(input()).toBe(field)
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith('next')
      expect(
        new FormData(app!.container.querySelector('form')!).get('query'),
      ).toBe('next')
      await vi.advanceTimersByTimeAsync(25)
      expect(onSearch).not.toHaveBeenCalled()
      expect(later).toHaveBeenCalledExactlyOnceWith('next')
    })
    it('resets without a search, honors cancellation and clears back to the field', async () => {
      vi.useFakeTimers()
      const onSearch = vi.fn(),
        onClear = vi.fn()
      await start({ search: { defaultValue: 'initial', onSearch, onClear } })
      await type('draft')
      app!.container.querySelector('form')!.reset()
      await app!.flush()
      await vi.runAllTimersAsync()
      expect(input().value).toBe('initial')
      expect(onSearch).not.toHaveBeenCalled()
      const cancel = (event: Event) => event.preventDefault()
      app!.container.querySelector('form')!.addEventListener('reset', cancel)
      await type('retained')
      app!.container.querySelector('form')!.reset()
      await app!.flush()
      expect(input().value).toBe('retained')
      app!.container
        .querySelector<HTMLButtonElement>('.search-input-clear')!
        .click()
      await app!.flush()
      expect(input().value).toBe('')
      expect(document.activeElement).toBe(input())
      expect(onClear).toHaveBeenCalledOnce()
    })
    it('retains controlled owner values and cancels stale searches on replacement or disposal', async () => {
      vi.useFakeTimers()
      const onSearch = vi.fn(),
        onValueChange = vi.fn()
      await start({ search: { value: 'owner', onSearch, onValueChange } })
      await type('request')
      expect(input().value).toBe('owner')
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith('request')
      await app!.update({
        search: { value: 'replacement', onSearch, onValueChange },
      })
      await vi.runAllTimersAsync()
      expect(onSearch).not.toHaveBeenCalled()
      await type('disposed')
      await app!.destroy()
      app = undefined
      await vi.runAllTimersAsync()
      expect(onSearch).not.toHaveBeenCalled()
    })
    it('waits for IME composition before searching and flushes Enter once', async () => {
      vi.useFakeTimers()
      const onSearch = vi.fn()
      await start({ search: { onSearch, debounceMs: 30 } })
      input().dispatchEvent(
        new CompositionEvent('compositionstart', { bubbles: true }),
      )
      await type('京都')
      await vi.advanceTimersByTimeAsync(40)
      expect(onSearch).not.toHaveBeenCalled()
      input().dispatchEvent(
        new CompositionEvent('compositionend', { bubbles: true }),
      )
      input().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      )
      await vi.runAllTimersAsync()
      expect(onSearch).toHaveBeenCalledExactlyOnceWith('京都')
    })
    it('copies without submitting and rejects stale clipboard completions', async () => {
      let finish!: () => void
      const writeText = vi.fn(
        () => new Promise<void>((resolve) => (finish = resolve)),
      )
      vi.stubGlobal('navigator', { clipboard: { writeText } })
      const copied = vi.fn()
      await start({ copy: { text: 'old', onCopy: copied } })
      const submit = vi.fn((event: Event) => event.preventDefault())
      app!.container.querySelector('form')!.addEventListener('submit', submit)
      const button =
        app!.container.querySelector<HTMLButtonElement>('.copy-button')!
      button.click()
      await app!.flush()
      expect(button.disabled).toBe(true)
      expect(writeText).toHaveBeenCalledExactlyOnceWith('old')
      await app!.update({ copy: { text: 'new', onCopy: copied } })
      finish()
      await app!.flush()
      expect(button.dataset.state).toBe('idle')
      expect(copied).not.toHaveBeenCalled()
      expect(submit).not.toHaveBeenCalled()
    })
    it('announces clipboard success and resets feedback', async () => {
      vi.useFakeTimers()
      vi.stubGlobal('navigator', {
        clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
      })
      const copied = vi.fn()
      await start({ copy: { text: 'course', resetDelay: 10, onCopy: copied } })
      app!.container.querySelector<HTMLButtonElement>('.copy-button')!.click()
      await app!.flush()
      expect(copied).toHaveBeenCalledExactlyOnceWith('course')
      expect(
        app!.container.querySelector('.copy-button-status')?.textContent,
      ).toBe('Copied')
      await vi.advanceTimersByTimeAsync(10)
      await app!.flush()
      expect(
        app!.container.querySelector('.copy-button-status')?.textContent,
      ).toBe('')
    })
    it('navigates steps around disabled items and preserves controlled ownership', async () => {
      const changed = vi.fn()
      await start({ stepper: { onActiveStepChange: changed } })
      const first =
        app!.container.querySelector<HTMLButtonElement>('.stepper-trigger')!
      first.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true,
          cancelable: true,
        }),
      )
      await app!.flush()
      expect(changed).toHaveBeenCalledExactlyOnceWith('review')
      expect(
        app!.container.querySelector('[aria-current=step]')?.closest('li')
          ?.dataset.value,
      ).toBe('review')
      await app!.update({
        stepper: { activeStep: 'details', onActiveStepChange: changed },
      })
      app!.container
        .querySelector<HTMLButtonElement>('[data-value=review] button')!
        .click()
      await app!.flush()
      expect(
        app!.container.querySelector('[aria-current=step]')?.closest('li')
          ?.dataset.value,
      ).toBe('details')
      expect(
        app!.container.querySelector<HTMLButtonElement>(
          '[data-value=blocked] button',
        )?.disabled,
      ).toBe(true)
    })
  })
}
