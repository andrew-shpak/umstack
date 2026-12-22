import '@angular/compiler'
import {
  Component,
  createComponent,
  createEnvironmentInjector,
  effect,
  ElementRef,
  inject,
  provideZonelessChangeDetection,
  runInInjectionContext,
  signal,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { describe, expect, it, vi } from 'vitest'
import { hooksContract } from '../../core/test-support/hooks-contract.js'
import {
  injectAnnouncer,
  injectCopy,
  injectDebouncedValue,
  injectDisclosure,
  injectElementSize,
  injectHotkey,
  injectInteractOutside,
} from '../dist/hooks.js'

class HooksExample {
  private readonly hostRef = inject(ElementRef<HTMLElement>)
  readonly toggleEl = signal<ElementRef<HTMLButtonElement> | undefined>(undefined)
  readonly panelEl = signal<ElementRef<HTMLElement> | undefined>(undefined)
  readonly measuredEl = signal<ElementRef<HTMLElement> | undefined>(undefined)

  readonly disclosure = injectDisclosure()
  readonly query = signal('')
  readonly debounced = injectDebouncedValue(this.query, 200)
  readonly copy = injectCopy('course-42')
  readonly size = injectElementSize(this.measuredEl)
  readonly announcer = injectAnnouncer()

  constructor() {
    injectInteractOutside([this.panelEl, this.toggleEl], () => this.disclosure.close(), {
      disabled: () => !this.disclosure.isOpen(),
    })
    injectHotkey('mod+k', () => this.disclosure.open())
  }

  ngAfterViewInit(): void {
    const root = this.hostRef.nativeElement
    this.toggleEl.set(new ElementRef(root.querySelector<HTMLButtonElement>('[data-hook="toggle"]')!))
    this.panelEl.set(new ElementRef(root.querySelector<HTMLElement>('[data-hook="panel"]')!))
    this.measuredEl.set(new ElementRef(root.querySelector<HTMLElement>('[data-hook="measured"]')!))
  }

  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value)
  }
}

Component({
  standalone: true,
  template: `
    <button #toggleEl type="button" data-hook="toggle" (click)="disclosure.toggle()">Toggle</button>
    <output data-hook="open">{{ disclosure.isOpen() }}</output>
    <div #panelEl data-hook="panel">Panel</div>
    <input data-hook="query" (input)="onQuery($event)" />
    <output data-hook="debounced">{{ debounced() }}</output>
    <button type="button" data-hook="copy" (click)="copy.copy()">Copy</button>
    <output data-hook="copy-state">{{ copy.state() }}</output>
    <div #measuredEl data-hook="measured">Measured</div>
    <output data-hook="size">{{ size().width }}x{{ size().height }}</output>
    <button type="button" data-hook="announce" (click)="announcer.announce('Saved')">Announce</button>
  `,
})(HooksExample)

hooksContract('Angular', async (host) => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const ref = createComponent(HooksExample, { environmentInjector: app.injector, hostElement: host })
  app.attachView(ref.hostView)
  return {
    async flush() {
      app.tick()
      await Promise.resolve()
      app.tick()
    },
    destroy() {
      ref.destroy()
      app.destroy()
    },
  }
})

describe('Angular hooks reactivity', () => {
  it('stays closed after an effect opened the disclosure', async () => {
    const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
    const ready = signal(false)
    const disclosure = runInInjectionContext(app.injector, () => {
      const state = injectDisclosure()
      effect(() => { if (ready()) state.open() })
      return state
    })
    try {
      ready.set(true)
      app.tick()
      expect(disclosure.isOpen()).toBe(true)
      disclosure.close()
      app.tick()
      expect(disclosure.isOpen()).toBe(false)
    } finally {
      app.destroy()
    }
  })

  it('resets copy state when the source signal changes and respects reactive hotkey disabled', async () => {
    const writeText = vi.fn(async () => {})
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    const fired = vi.fn()

    class ReactiveExample {
      readonly text = signal('first')
      readonly disabled = signal(false)
      readonly copy = injectCopy(this.text)
      constructor() {
        injectHotkey('mod+k', () => fired(), { disabled: this.disabled })
      }
    }
    Component({ standalone: true, template: '<output>{{ copy.state() }}</output>' })(ReactiveExample)

    const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
    const host = document.createElement('div')
    document.body.append(host)
    const ref = createComponent(ReactiveExample, { environmentInjector: app.injector, hostElement: host })
    app.attachView(ref.hostView)
    const flush = async () => {
      app.tick()
      await Promise.resolve()
      app.tick()
    }
    try {
      await flush()
      ref.instance.copy.copy()
      await flush()
      expect(ref.instance.copy.state()).toBe('copied')
      ref.instance.text.set('second')
      await flush()
      expect(ref.instance.copy.state()).toBe('idle')

      const press = () => {
        const event = new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true })
        document.body.dispatchEvent(event)
      }
      press()
      expect(fired).toHaveBeenCalledTimes(1)
      ref.instance.disabled.set(true)
      await flush()
      press()
      expect(fired).toHaveBeenCalledTimes(1)
    } finally {
      ref.destroy()
      app.destroy()
      host.remove()
      vi.unstubAllGlobals()
    }
  })

  it('is safe to invoke all hooks when browser globals are unavailable (SSR)', async () => {
    const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
    const injector = createEnvironmentInjector([], app.injector)
    vi.stubGlobal('document', undefined)
    vi.stubGlobal('window', undefined)
    vi.stubGlobal('ResizeObserver', undefined)
    try {
      runInInjectionContext(injector, () => {
        const disclosure = injectDisclosure({ defaultOpen: true })
        const query = signal('hello')
        const debounced = injectDebouncedValue(query, 100)
        const copy = injectCopy('secret')
        const size = injectElementSize(() => null)
        const announcer = injectAnnouncer()
        injectHotkey('mod+k', () => {})
        injectInteractOutside([], () => {})

        expect(disclosure.isOpen()).toBe(true)
        expect(debounced()).toBe('hello')
        expect(copy.state()).toBe('idle')
        expect(size()).toEqual({ width: 0, height: 0 })
        expect(() => announcer.announce('Saved')).not.toThrow()
      })
    } finally {
      vi.unstubAllGlobals()
      injector.destroy()
      app.destroy()
    }
  })
})
