import '@angular/compiler'
import {
  Component,
  createComponent,
  provideZonelessChangeDetection,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmAlert } from '../dist/alert.js'
import { UmChip } from '../dist/chip.js'
import { UmAutocomplete, UmDatePicker } from '../dist/index.js'
import { UmInputOtp } from '../dist/input-otp.js'
import { UmListbox, UmListboxItem, UmListboxSection } from '../dist/listbox.js'
import { UmMenu, UmMenuItem, UmMenuSection } from '../dist/menu.js'
import { UmNavbarMenu, UmNavbarMenuToggle } from '../dist/navbar.js'
import { UmSnippet } from '../dist/snippet.js'
import { UmTab, UmTabList, UmTabPanel, UmTabs } from '../dist/tabs.js'
import { UmTextarea } from '../dist/textarea.js'
import { UmToast, UmToastRegion } from '../dist/toast.js'
import { UmUpload } from '../dist/upload.js'

const cleanups: Array<() => void> = []

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup()
  document.body.replaceChildren()
})

async function render(component: new () => unknown) {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const host = document.createElement('div')
  document.body.append(host)
  const ref = createComponent(component, { environmentInjector: app.injector, hostElement: host })
  app.attachView(ref.hostView)
  app.tick()
  await Promise.resolve()
  app.tick()
  const destroy = () => {
    ref.destroy()
    app.destroy()
  }
  cleanups.push(destroy)
  return { app, host, ref }
}

describe('Angular existing component accessibility regressions', () => {
  it('Toast close button uses type="button" inside forms and hides decorative icons', async () => {
    class Host {}
    Component({
      standalone: true,
      imports: [UmToastRegion, UmToast],
      template: `
        <form>
          <um-toast-region>
            <um-toast [closeable]="true" [duration]="3000">Saved</um-toast>
          </um-toast-region>
        </form>
      `,
    })(Host)

    const { host } = await render(Host)
    const form = host.querySelector('form')!
    const submit = vi.fn((event: Event) => event.preventDefault())
    form.addEventListener('submit', submit)

    const region = host.querySelector('.toast-region')!
    expect(region.getAttribute('role')).toBe('region')
    expect(region.getAttribute('aria-label')).toBe('Notifications')

    const close = host.querySelector<HTMLButtonElement>('.toast-close')!
    expect(close.type).toBe('button')
    expect(close.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.toast-progress')?.getAttribute('aria-hidden')).toBe('true')

    close.click()
    expect(submit).not.toHaveBeenCalled()
  })

  it('Tabs use type="button", explicit aria-selected, and native hidden on inactive panels', async () => {
    class Host {}
    Component({
      standalone: true,
      imports: [UmTabs, UmTabList, UmTab, UmTabPanel],
      template: `
        <form>
          <um-tabs>
            <um-tab-list ariaLabel="Sections">
              <um-tab tabId="a" [selected]="true">First</um-tab>
              <um-tab tabId="b" [selected]="false">Second</um-tab>
            </um-tab-list>
            <um-tab-panel tabId="a" [hidden]="false">Panel A</um-tab-panel>
            <um-tab-panel tabId="b" [hidden]="true">Panel B</um-tab-panel>
          </um-tabs>
        </form>
      `,
    })(Host)

    const { host } = await render(Host)
    const tabs = [...host.querySelectorAll<HTMLButtonElement>('button[role="tab"]')]
    expect(tabs.map((tab) => tab.type)).toEqual(['button', 'button'])
    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['true', 'false'])

    const panels = [...host.querySelectorAll<HTMLElement>('[role="tabpanel"]')]
    expect(panels[0]!.hidden).toBe(false)
    expect(panels[1]!.hidden).toBe(true)
  })

  it('activates focused menu items and options with Enter and Space', async () => {
    const activate = vi.fn()
    class Host { activate = activate }
    Component({
      standalone: true,
      imports: [UmListbox, UmListboxItem, UmMenu, UmMenuItem],
      template: `
        <um-menu aria-label="Actions">
          <um-menu-item (click)="activate('rename')">Rename <button type="button">Help</button></um-menu-item>
          <um-menu-item [disabled]="true" (click)="activate('delete')">Delete</um-menu-item>
        </um-menu>
        <um-listbox aria-label="Cities">
          <um-listbox-item (click)="activate('lviv')">Lviv</um-listbox-item>
        </um-listbox>
      `,
    })(Host)

    const { host } = await render(Host)
    const press = (target: Element, key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      target.dispatchEvent(event)
      return event.defaultPrevented
    }
    const [rename, remove] = host.querySelectorAll('[role="menuitem"]')
    expect([press(rename!, 'Enter'), press(rename!, 'a'), press(host.querySelector('[role="option"]')!, ' ')]).toEqual([true, false, true])
    // The nested control handles its own keys, and a disabled item stays inert.
    expect([press(rename!.querySelector('button')!, 'Enter'), press(remove!, 'Enter')]).toEqual([false, false])
    expect(activate.mock.calls).toEqual([['rename'], ['lviv']])
  })

  it('Listbox and Menu expose aria-disabled on disabled items and name titled sections', async () => {
    class Host {}
    Component({
      standalone: true,
      imports: [UmListbox, UmListboxSection, UmListboxItem, UmMenu, UmMenuSection, UmMenuItem],
      template: `
        <um-listbox aria-label="Cities">
          <um-listbox-section title="West">
            <um-listbox-item [selected]="false" [disabled]="true">Lviv</um-listbox-item>
          </um-listbox-section>
        </um-listbox>
        <um-menu aria-label="Actions">
          <um-menu-section title="Danger">
            <um-menu-item [disabled]="true">Archive</um-menu-item>
          </um-menu-section>
        </um-menu>
      `,
    })(Host)

    const { host } = await render(Host)
    const listboxSection = host.querySelector('.listbox-section')!
    const listboxOption = host.querySelector('.listbox-item')!
    expect(listboxSection.getAttribute('aria-label')).toBe('West')
    expect(listboxOption.getAttribute('aria-disabled')).toBe('true')
    expect(listboxOption.getAttribute('aria-selected')).toBe('false')

    const menuSection = host.querySelector('.menu-section')!
    const menuItem = host.querySelector('.menu-item')!
    expect(menuSection.getAttribute('aria-label')).toBe('Danger')
    expect(menuItem.getAttribute('aria-disabled')).toBe('true')
  })

  it('NavbarMenuToggle exposes aria-expanded="false", hides toggle glyph, and NavbarMenu hides when closed', async () => {
    class Host {}
    Component({
      standalone: true,
      imports: [UmNavbarMenuToggle, UmNavbarMenu],
      template: `
        <um-navbar-menu-toggle [isOpen]="false" />
        <um-navbar-menu [isOpen]="false">Links</um-navbar-menu>
      `,
    })(Host)

    const { host } = await render(Host)
    const toggle = host.querySelector<HTMLButtonElement>('.navbar-toggle')!
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.querySelector('.navbar-toggle-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector<HTMLElement>('.navbar-menu')?.hidden).toBe(true)
  })

  it('Autocomplete and DatePicker associate labels, descriptions, expanded state, and hide decorative icons', async () => {
    class Host {}
    Component({
      standalone: true,
      imports: [UmAutocomplete, UmDatePicker],
      template: `
        <um-autocomplete label="City" description="Pick one" [clearable]="true" />
        <um-date-picker label="Start date" description="ISO date" [clearable]="true" />
      `,
    })(Host)

    const { host } = await render(Host)

    const acLabel = host.querySelector<HTMLLabelElement>('.autocomplete-label')!
    const acInput = host.querySelector<HTMLInputElement>('.autocomplete-input')!
    const acHelper = host.querySelector<HTMLElement>('.autocomplete-helper')!
    expect(acInput.id).toBeTruthy()
    expect(acLabel.htmlFor).toBe(acInput.id)
    expect(acInput.getAttribute('aria-describedby')).toBe(acHelper.id)
    expect(host.querySelector('.autocomplete-clear-btn svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.autocomplete-icon svg')?.getAttribute('aria-hidden')).toBe('true')

    const dpLabel = host.querySelector<HTMLLabelElement>('.date-picker-label')!
    const dpInput = host.querySelector<HTMLInputElement>('.date-picker-input')!
    const dpHelper = host.querySelector<HTMLElement>('.date-picker-helper')!
    const dpTrigger = host.querySelector<HTMLButtonElement>('.date-picker-selector-button')!
    expect(dpInput.id).toBeTruthy()
    expect(dpLabel.htmlFor).toBe(dpInput.id)
    expect(dpInput.getAttribute('aria-describedby')).toBe(dpHelper.id)
    expect(dpTrigger.getAttribute('aria-expanded')).toBe('false')
    expect(host.querySelector('.date-picker-clear-btn svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(dpTrigger.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('InputOtp ignores synthetic input events when readOnly or disabled', async () => {
    class Host {
      code = '1234'
    }
    Component({
      standalone: true,
      imports: [UmInputOtp],
      template: `<um-input-otp [length]="4" [readOnly]="true" [(value)]="code" />`,
    })(Host)

    const { app, host, ref } = await render(Host)
    const first = host.querySelector<HTMLInputElement>('.input-otp-cell')!
    first.value = '9'
    first.dispatchEvent(new Event('input', { bubbles: true }))
    app.tick()

    expect((ref.instance as Host).code).toBe('1234')
    expect(first.value).toBe('1')
  })

  it('Alert, Chip, Textarea, Upload, and Snippet hide decorative icons from assistive technologies', async () => {
    class Host {}
    Component({
      standalone: true,
      imports: [UmAlert, UmChip, UmTextarea, UmUpload, UmSnippet],
      template: `
        <um-alert [dismissible]="true">Notice</um-alert>
        <um-chip variant="dot" [closeable]="true">Tag</um-chip>
        <um-textarea label="Bio" [clearable]="true" />
        <um-upload label="Files" />
        <um-snippet>pnpm test</um-snippet>
      `,
    })(Host)

    const { host } = await render(Host)
    expect(host.querySelector('.alert-close svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.chip-dot')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.chip-close svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.clear-button svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.upload-dropzone-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.snippet-symbol')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.snippet-copy-icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.snippet-check-icon')?.getAttribute('aria-hidden')).toBe('true')
  })
})
