import '@angular/compiler'
import {
  Component,
  createComponent,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import type { ButtonVariant, SemanticColor, Size } from '@umstack/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmButton, UmButtonGroup } from '../dist/button.js'
import { UmUser } from '../dist/user.js'

const cleanups: Array<() => void> = []

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

async function render<T>(component: new () => T) {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const host = document.createElement('div')
  document.body.append(host)
  const ref = createComponent(component, { environmentInjector: app.injector, hostElement: host })
  app.attachView(ref.hostView)
  app.tick()
  await Promise.resolve()
  app.tick()
  cleanups.push(() => {
    ref.destroy()
    app.destroy()
  })
  return { app, host, ref }
}

describe('Angular UmButton & UmButtonGroup without @umstack/web', () => {
  it('renders native buttons with default type="button" and supports form submit/reset', async () => {
    expect(customElements.get('um-button')).toBeUndefined()
    const submit = vi.fn((event: Event) => event.preventDefault())

    class Host {
      onSubmit = submit
    }
    Component({
      standalone: true,
      imports: [UmButton],
      template: `
        <form (submit)="onSubmit($event)">
          <input name="title" value="Initial" />
          <um-btn>Action</um-btn>
          <um-btn type="submit" name="intent" value="publish">Publish</um-btn>
          <um-btn type="reset">Reset</um-btn>
        </form>
      `,
    })(Host)

    const { host } = await render(Host)
    expect(host.querySelector('um-button')).toBeNull()
    const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('button.btn'))
    expect(buttons).toHaveLength(3)
    expect(buttons[0]!.type).toBe('button')
    expect(buttons[0]!.dataset.variant).toBe('solid')
    expect(buttons[0]!.dataset.color).toBe('default')
    expect(buttons[0]!.dataset.size).toBe('md')

    buttons[0]!.click()
    expect(submit).not.toHaveBeenCalled()

    expect(buttons[1]!.type).toBe('submit')
    expect(buttons[1]!.name).toBe('intent')
    expect(buttons[1]!.value).toBe('publish')
    buttons[1]!.click()
    expect(submit).toHaveBeenCalledOnce()

    const field = host.querySelector<HTMLInputElement>('input[name="title"]')!
    field.value = 'Edited'
    buttons[2]!.click()
    expect(field.value).toBe('Initial')
  })

  it('blocks disabled/loading activation, exposes aria-busy, and supports spinner slot and placement', async () => {
    const clicked = vi.fn()
    const submit = vi.fn((event: Event) => event.preventDefault())
    const loading = signal(true)
    const placement = signal<'start' | 'end'>('start')

    class Host {
      loading = loading
      placement = placement
      onClick = clicked
      onSubmit = submit
    }
    Component({
      standalone: true,
      imports: [UmButton],
      template: `
        <form (submit)="onSubmit($event)">
          <um-btn type="submit" [disabled]="true" (click)="onClick('disabled')">Disabled</um-btn>
          <um-btn type="submit" [loading]="loading()" [spinnerPlacement]="placement()" (click)="onClick('loading')">Save</um-btn>
          <um-btn [loading]="true" spinnerPlacement="end">
            <span slot="spinner" class="custom-spin" aria-hidden="true">*</span>
            Custom
          </um-btn>
        </form>
      `,
    })(Host)

    const { app, host } = await render(Host)
    const [disabledBtn, loadingBtn, customBtn] = Array.from(host.querySelectorAll<HTMLButtonElement>('button.btn'))

    expect(disabledBtn!.disabled).toBe(true)
    disabledBtn!.click()
    disabledBtn!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(clicked).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()

    expect(loadingBtn!.disabled).toBe(true)
    expect(loadingBtn!.getAttribute('aria-busy')).toBe('true')
    expect(loadingBtn!.dataset.loading).toBe('true')
    const spinner = loadingBtn!.querySelector('.btn-spinner')
    expect(spinner).not.toBeNull()
    expect(spinner!.getAttribute('aria-hidden')).toBe('true')
    expect(loadingBtn!.firstElementChild).toBe(spinner)

    loadingBtn!.click()
    loadingBtn!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(clicked).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()

    placement.set('end')
    app.tick()
    expect(loadingBtn!.lastElementChild).toBe(loadingBtn!.querySelector('.btn-spinner'))

    expect(customBtn!.querySelector('.btn-spinner')).toBeNull()
    expect(customBtn!.lastElementChild?.className).toBe('custom-spin')

    loading.set(false)
    app.tick()
    expect(loadingBtn!.disabled).toBe(false)
    expect(loadingBtn!.getAttribute('aria-busy')).toBeNull()
    expect(loadingBtn!.querySelector('.btn-spinner')).toBeNull()
    loadingBtn!.click()
    expect(clicked).toHaveBeenCalledExactlyOnceWith('loading')
  })

  it('renders href as an anchor and makes disabled/loading links non-navigable', async () => {
    const clicked = vi.fn((event: Event) => event.preventDefault())
    const disabled = signal(true)
    const loading = signal(false)

    class Host {
      disabled = disabled
      loading = loading
      onClick = clicked
    }
    Component({
      standalone: true,
      imports: [UmButton],
      template: `<um-btn href="#docs" [disabled]="disabled()" [loading]="loading()" (click)="onClick($event)">Docs</um-btn>`,
    })(Host)

    const { app, host } = await render(Host)
    const link = host.querySelector<HTMLAnchorElement>('a.btn')
    expect(link).not.toBeNull()
    expect(host.querySelector('button')).toBeNull()
    expect(link!.textContent?.trim()).toBe('Docs')
    expect(link!.hasAttribute('href')).toBe(false)
    expect(link!.getAttribute('aria-disabled')).toBe('true')
    expect(link!.dataset.disabled).toBe('true')
    expect(link!.tabIndex).toBe(-1)

    const blocked = new MouseEvent('click', { bubbles: true, cancelable: true })
    link!.dispatchEvent(blocked)
    expect(blocked.defaultPrevented).toBe(true)
    expect(clicked).not.toHaveBeenCalled()

    disabled.set(false)
    loading.set(true)
    app.tick()
    expect(link!.hasAttribute('href')).toBe(false)
    expect(link!.getAttribute('aria-busy')).toBe('true')
    expect(link!.getAttribute('aria-disabled')).toBe('true')
    link!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(clicked).not.toHaveBeenCalled()

    loading.set(false)
    app.tick()
    expect(link!.getAttribute('href')).toBe('#docs')
    expect(link!.getAttribute('aria-disabled')).toBeNull()
    expect(link!.getAttribute('aria-busy')).toBeNull()
    expect(link!.hasAttribute('tabindex')).toBe(false)

    link!.click()
    expect(clicked).toHaveBeenCalledOnce()
  })

  it('forwards aria attributes on icon-only buttons and triggers ripple only on primary pointerdown when enabled', async () => {
    const disableRipple = signal(false)
    const disableAnimation = signal(false)

    class Host {
      disableRipple = disableRipple
      disableAnimation = disableAnimation
    }
    Component({
      standalone: true,
      imports: [UmButton],
      template: `
        <um-btn
          [iconOnly]="true"
          aria-label="Close dialog"
          aria-describedby="close-hint"
          [disableRipple]="disableRipple()"
          [disableAnimation]="disableAnimation()"
        >X</um-btn>
      `,
    })(Host)

    const { app, host } = await render(Host)
    const button = host.querySelector<HTMLButtonElement>('button.btn')!
    expect(button.hasAttribute('data-icon-only')).toBe(true)
    expect(button.getAttribute('aria-label')).toBe('Close dialog')
    expect(button.getAttribute('aria-describedby')).toBe('close-hint')

    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({
      left: 0, top: 0, right: 80, bottom: 40, width: 80, height: 40, x: 0, y: 0, toJSON() { return {} },
    })

    button.dispatchEvent(new MouseEvent('pointerdown', { button: 2, clientX: 10, clientY: 10, bubbles: true }))
    expect(button.querySelector('.ripple')).toBeNull()

    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10, bubbles: true }))
    expect(button.querySelectorAll('.ripple')).toHaveLength(1)
    button.querySelector('.ripple')!.remove()

    disableRipple.set(true)
    app.tick()
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10, bubbles: true }))
    expect(button.querySelector('.ripple')).toBeNull()

    disableRipple.set(false)
    disableAnimation.set(true)
    app.tick()
    expect(button.hasAttribute('data-disable-animation')).toBe(true)
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10, bubbles: true }))
    expect(button.querySelector('.ripple')).toBeNull()
  })

  it('UmButtonGroup renders role="group" and passes reactive defaults that child inputs override', async () => {
    expect(customElements.get('um-button-group')).toBeUndefined()
    const variant = signal<ButtonVariant>('bordered')
    const color = signal<SemanticColor>('primary')
    const size = signal<Size>('sm')
    const disabled = signal(false)

    class Host {
      variant = variant
      color = color
      size = size
      disabled = disabled
    }
    Component({
      standalone: true,
      imports: [UmButtonGroup, UmButton],
      template: `
        <um-btn-group [variant]="variant()" [color]="color()" [size]="size()" [disabled]="disabled()" [fullWidth]="true">
          <um-btn>Inherited</um-btn>
          <um-btn variant="solid" color="danger" size="lg" [disabled]="false">Overridden</um-btn>
        </um-btn-group>
      `,
    })(Host)

    const { app, host } = await render(Host)
    expect(host.querySelector('um-button-group')).toBeNull()
    const group = host.querySelector<HTMLElement>('.btn-group')!
    expect(group.getAttribute('role')).toBe('group')
    expect(group.hasAttribute('data-full-width')).toBe(true)

    const [inherited, overridden] = Array.from(group.querySelectorAll<HTMLButtonElement>('button.btn'))
    expect(inherited!.dataset.variant).toBe('bordered')
    expect(inherited!.dataset.color).toBe('primary')
    expect(inherited!.dataset.size).toBe('sm')
    expect(inherited!.disabled).toBe(false)

    expect(overridden!.dataset.variant).toBe('solid')
    expect(overridden!.dataset.color).toBe('danger')
    expect(overridden!.dataset.size).toBe('lg')
    expect(overridden!.disabled).toBe(false)

    variant.set('flat')
    color.set('success')
    size.set('lg')
    disabled.set(true)
    app.tick()

    expect(inherited!.dataset.variant).toBe('flat')
    expect(inherited!.dataset.color).toBe('success')
    expect(inherited!.dataset.size).toBe('lg')
    expect(inherited!.disabled).toBe(true)

    expect(overridden!.dataset.variant).toBe('solid')
    expect(overridden!.dataset.color).toBe('danger')
    expect(overridden!.dataset.size).toBe('lg')
    // A child cannot opt out of a disabled group.
    expect(overridden!.disabled).toBe(true)
  })

  it('UmUser renders native user and avatar DOM without @umstack/web registered', async () => {
    expect(customElements.get('um-avatar')).toBeUndefined()
    expect(customElements.get('um-user')).toBeUndefined()

    class Host {}
    Component({
      standalone: true,
      imports: [UmUser],
      template: `<um-user name="Olena Kovalenko" description="Coordinator" />`,
    })(Host)

    const { host } = await render(Host)
    expect(host.querySelector('.user-name')?.textContent).toBe('Olena Kovalenko')
    expect(host.querySelector('.user-description')?.textContent).toBe('Coordinator')
    expect(host.querySelector('.avatar-name')?.textContent).toBe('OK')
  })
})
