import '@angular/compiler'
import {
  Component,
  createComponent,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmInput } from '../dist/input.js'

const cleanups: Array<() => void> = []

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup()
  document.body.replaceChildren()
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

describe('Angular UmInput without @umstack/web', () => {
  it('renders native input and label tied by id, merges aria-describedby, and sets aria-invalid and required', async () => {
    expect(customElements.get('um-input')).toBeUndefined()
    const errorMessage = signal<string | undefined>(undefined)

    class Host {
      errorMessage = errorMessage
    }
    Component({
      standalone: true,
      imports: [UmInput],
      template: `
        <um-inp
          label="Work email"
          description="We never share it."
          aria-describedby="external-note"
          [errorMessage]="errorMessage()"
          [required]="true"
          variant="bordered"
          size="lg"
        />
      `,
    })(Host)

    const { app, host } = await render(Host)
    expect(host.querySelector('um-input')).toBeNull()
    const wrapper = host.querySelector<HTMLElement>('.input-wrapper')!
    const input = host.querySelector<HTMLInputElement>('input.input')!
    const label = host.querySelector<HTMLLabelElement>('label.input-label')!
    const helper = host.querySelector<HTMLElement>('.input-helper')!

    expect(input).not.toBeNull()
    expect(label).not.toBeNull()
    expect(input.id).not.toBe('')
    expect(label.htmlFor).toBe(input.id)
    expect(input.required).toBe(true)
    expect(wrapper.dataset.required).toBe('true')
    expect(input.getAttribute('aria-invalid')).toBeNull()
    expect(input.getAttribute('aria-describedby')).toBe(`external-note ${helper.id}`)
    expect(helper.textContent?.trim()).toBe('We never share it.')

    errorMessage.set('Invalid email address')
    app.tick()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(wrapper.dataset.invalid).toBe('true')
    expect(host.querySelector('.input-helper')!.textContent?.trim()).toBe('Invalid email address')
    expect(input.getAttribute('aria-describedby')).toBe(`external-note ${host.querySelector('.input-helper')!.id}`)
  })

  it('enforces controlled value ownership on rejection, supports [(value)], and preserves uncontrolled values', async () => {
    const rejectedChanges: string[] = []
    const locked = signal('FIXED')

    class ControlledHost {
      locked = locked
      onChange(value: string) {
        rejectedChanges.push(value)
      }
    }
    Component({
      standalone: true,
      imports: [UmInput],
      template: `<um-inp label="Code" [value]="locked()" (valueChange)="onChange($event)" />`,
    })(ControlledHost)

    const controlled = await render(ControlledHost)
    const controlledInput = controlled.host.querySelector<HTMLInputElement>('input.input')!
    expect(controlledInput.value).toBe('FIXED')
    controlledInput.value = 'MUTATED'
    controlledInput.dispatchEvent(new Event('input', { bubbles: true }))
    controlled.app.tick()
    expect(rejectedChanges).toEqual(['MUTATED'])
    expect(controlledInput.value).toBe('FIXED')

    locked.set('ACCEPTED')
    controlled.app.tick()
    expect(controlledInput.value).toBe('ACCEPTED')

    // Two-way [(value)] binding
    class TwoWayHost {
      text = 'start'
    }
    Component({
      standalone: true,
      imports: [UmInput],
      template: `<um-inp label="TwoWay" [(value)]="text" />`,
    })(TwoWayHost)

    const twoWay = await render(TwoWayHost)
    const twoWayInput = twoWay.host.querySelector<HTMLInputElement>('input.input')!
    expect(twoWayInput.value).toBe('start')
    twoWayInput.value = 'updated'
    twoWayInput.dispatchEvent(new Event('input', { bubbles: true }))
    twoWay.app.tick()
    expect(twoWay.ref.instance.text).toBe('updated')
    expect(twoWayInput.value).toBe('updated')

    // Uncontrolled mode survives unrelated input updates
    const description = signal<string | undefined>(undefined)
    const uncontrolledChanges: string[] = []
    class UncontrolledHost {
      description = description
      onChange(value: string) {
        uncontrolledChanges.push(value)
      }
    }
    Component({
      standalone: true,
      imports: [UmInput],
      template: `<um-inp label="City" [description]="description()" (valueChange)="onChange($event)" />`,
    })(UncontrolledHost)

    const uncontrolled = await render(UncontrolledHost)
    const uncontrolledInput = uncontrolled.host.querySelector<HTMLInputElement>('input.input')!
    uncontrolledInput.value = 'Kyiv'
    uncontrolledInput.dispatchEvent(new Event('input', { bubbles: true }))
    uncontrolled.app.tick()
    expect(uncontrolledChanges).toEqual(['Kyiv'])
    expect(uncontrolledInput.value).toBe('Kyiv')

    description.set('Capital city')
    uncontrolled.app.tick()
    expect(uncontrolledInput.value).toBe('Kyiv')
  })

  it('keeps the caret in place when a controlled parent accepts an edit in the middle', async () => {
    const text = signal('abcd')
    class Host {
      text = text
    }
    Component({
      standalone: true,
      imports: [UmInput],
      template: `<um-inp label="Code" [(value)]="text" />`,
    })(Host)

    const { app, host } = await render(Host)
    const input = host.querySelector<HTMLInputElement>('input.input')!
    input.focus()
    input.value = 'abXcd'
    input.setSelectionRange(3, 3)
    input.dispatchEvent(new Event('input', { bubbles: true }))
    app.tick()

    expect(text()).toBe('abXcd')
    expect(input.value).toBe('abXcd')
    expect(input.selectionStart).toBe(3)
  })

  it('hides clear button when empty, disabled, readonly, or noClear, and clears with focus and single callbacks', async () => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    const valueChanges: string[] = []
    const clears = vi.fn()
    const disabled = signal(false)
    const readonly = signal(false)
    const noClear = signal(false)

    class Host {
      disabled = disabled
      readonly = readonly
      noClear = noClear
      onSubmit = submit
      onValueChange = (value: string) => valueChanges.push(value)
      onClear = clears
    }
    Component({
      standalone: true,
      imports: [UmInput],
      template: `
        <form (submit)="onSubmit($event)">
          <um-inp
            label="Search"
            [disabled]="disabled()"
            [readonly]="readonly()"
            [noClear]="noClear()"
            (valueChange)="onValueChange($event)"
            (clear)="onClear()"
          />
        </form>
      `,
    })(Host)

    const { app, host } = await render(Host)
    const input = host.querySelector<HTMLInputElement>('input.input')!
    const clearBtn = () => host.querySelector<HTMLButtonElement>('.input-clear-btn')

    expect(clearBtn()).toBeNull()

    input.value = 'hello'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    app.tick()
    expect(clearBtn()).not.toBeNull()
    expect(clearBtn()!.type).toBe('button')

    disabled.set(true)
    app.tick()
    expect(clearBtn()).toBeNull()

    disabled.set(false)
    readonly.set(true)
    app.tick()
    expect(clearBtn()).toBeNull()

    readonly.set(false)
    noClear.set(true)
    app.tick()
    expect(clearBtn()).toBeNull()

    noClear.set(false)
    app.tick()
    clearBtn()!.click()
    app.tick()

    expect(input.value).toBe('')
    expect(document.activeElement).toBe(input)
    expect(clears).toHaveBeenCalledOnce()
    expect(valueChanges).toEqual(['hello', ''])
    expect(submit).not.toHaveBeenCalled()
    expect(clearBtn()).toBeNull()

    // Controlled clear calls both outputs once and restores DOM if parent rejects
    const lockedChanges: string[] = []
    const lockedClears = vi.fn()
    class LockedHost {
      onValueChange = (value: string) => lockedChanges.push(value)
      onClear = lockedClears
    }
    Component({
      standalone: true,
      imports: [UmInput],
      template: `<um-inp label="Locked" value="keep" (valueChange)="onValueChange($event)" (clear)="onClear()" />`,
    })(LockedHost)

    const locked = await render(LockedHost)
    const lockedInput = locked.host.querySelector<HTMLInputElement>('input.input')!
    locked.host.querySelector<HTMLButtonElement>('.input-clear-btn')!.click()
    locked.app.tick()
    expect(lockedClears).toHaveBeenCalledOnce()
    expect(lockedChanges).toEqual([''])
    expect(document.activeElement).toBe(lockedInput)
    expect(lockedInput.value).toBe('keep')
  })

  it('integrates with native FormData, validation attributes, and form reset with cleanup', async () => {
    const disabled = signal(false)
    const readonly = signal(false)
    const labelPlacement = signal<'outside' | 'inside'>('outside')
    class Host {
      disabled = disabled
      readonly = readonly
      labelPlacement = labelPlacement
    }
    Component({
      standalone: true,
      imports: [UmInput],
      template: `
        <form>
          <um-inp
            label="Quantity"
            [labelPlacement]="labelPlacement()"
            name="quantity"
            type="number"
            defaultValue="2"
            [disabled]="disabled()"
            [readonly]="readonly()"
            [min]="1"
            [max]="10"
            [step]="1"
            pattern="[0-9]+"
            autocomplete="off"
            [minLength]="1"
            [maxLength]="3"
          />
        </form>
      `,
    })(Host)

    const { app, host, ref } = await render(Host)
    const form = host.querySelector('form')!
    const input = host.querySelector<HTMLInputElement>('input.input')!

    expect(input.type).toBe('number')
    expect(input.min).toBe('1')
    expect(input.max).toBe('10')
    expect(input.step).toBe('1')
    expect(input.pattern).toBe('[0-9]+')
    expect(input.getAttribute('autocomplete')).toBe('off')
    expect(input.minLength).toBe(1)
    expect(input.maxLength).toBe(3)
    expect(new FormData(form).get('quantity')).toBe('2')

    labelPlacement.set('inside')
    app.tick()
    expect(host.querySelector('.input-field-wrapper > label.input-label')).not.toBeNull()

    input.value = '7'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    app.tick()
    expect(new FormData(form).get('quantity')).toBe('7')

    // Disabled excludes field from FormData; readonly blocks edits
    disabled.set(true)
    app.tick()
    expect(new FormData(form).has('quantity')).toBe(false)
    disabled.set(false)
    readonly.set(true)
    app.tick()
    expect(new FormData(form).get('quantity')).toBe('7')
    input.value = '9'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    app.tick()
    expect(input.value).toBe('7')
    readonly.set(false)
    app.tick()

    // Cancelled reset keeps current value
    const prevent = (event: Event) => event.preventDefault()
    form.addEventListener('reset', prevent)
    form.reset()
    await Promise.resolve()
    app.tick()
    expect(input.value).toBe('7')

    // Accepted reset restores initial value
    form.removeEventListener('reset', prevent)
    form.reset()
    await Promise.resolve()
    app.tick()
    expect(input.value).toBe('2')

    // Destroy removes the form reset listener
    const removeSpy = vi.spyOn(form, 'removeEventListener')
    ref.destroy()
    expect(removeSpy).toHaveBeenCalledWith('reset', expect.any(Function))
  })

  it('does not break IME composition on controlled inputs', async () => {
    const changes: string[] = []

    class Host {
      value = 'a'
      onChange = (value: string) => changes.push(value)
    }
    Component({
      standalone: true,
      imports: [UmInput],
      template: `<um-inp label="Japanese" [value]="value" (valueChange)="onChange($event)" />`,
    })(Host)

    const { app, host } = await render(Host)
    const input = host.querySelector<HTMLInputElement>('input.input')!

    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    input.value = 'aに'
    input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
    app.tick()
    expect(input.value).toBe('aに')
    expect(changes).toEqual([])

    input.value = 'a日'
    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '日' }))
    app.tick()
    expect(changes).toEqual(['a日'])
    // Parent rejected the committed change, so DOM restores after composition ends
    expect(input.value).toBe('a')
  })
})
