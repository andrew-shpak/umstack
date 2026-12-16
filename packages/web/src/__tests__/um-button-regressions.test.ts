import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmButton } from '../elements/um-button.js'
import { UmButtonGroup } from '../elements/um-button-group.js'

beforeAll(() => {
  if (!customElements.get('um-button')) customElements.define('um-button', UmButton)
  if (!customElements.get('um-button-group')) customElements.define('um-button-group', UmButtonGroup)
})

afterEach(() => {
  document.body.replaceChildren()
})

function mount(html: string) {
  const host = document.createElement('div')
  host.innerHTML = html
  document.body.append(host)
  return host
}

function inner(el: Element) {
  return el.querySelector<HTMLButtonElement | HTMLAnchorElement>('.btn')!
}

describe('UmButton dynamic attributes', () => {
  it('patches the same native button in place so focus survives attribute changes', () => {
    const host = mount('<um-button>Save</um-button>')
    const el = host.querySelector('um-button')!
    const button = inner(el) as HTMLButtonElement
    button.focus()
    expect(document.activeElement).toBe(button)

    el.setAttribute('title', 'Save changes')
    el.setAttribute('variant', 'bordered')
    expect(inner(el)).toBe(button)
    expect(button.title).toBe('Save changes')
    expect(button.dataset.variant).toBe('bordered')
    expect(document.activeElement).toBe(button)

    el.setAttribute('loading', '')
    el.removeAttribute('loading')
    expect(inner(el)).toBe(button)
    expect(button.disabled).toBe(false)
    expect(button.hasAttribute('aria-busy')).toBe(false)
    expect(button.querySelector('.btn-spinner')).toBeNull()
    expect(button.textContent).toBe('Save')
  })

  it('creates no ripple while disable-ripple is set and one after it is removed', () => {
    const host = mount('<um-button disable-ripple>Press</um-button>')
    const el = host.querySelector('um-button')!
    const button = inner(el)
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 120, 40))
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    expect(button.querySelector('.ripple')).toBeNull()
    el.removeAttribute('disable-ripple')
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    expect(button.querySelectorAll('.ripple')).toHaveLength(1)
  })

  it('removes stale optional attributes when the host attribute is removed', () => {
    const host = mount('<um-button type="submit" name="intent" value="save" form="f" title="T" radius="full">Go</um-button>')
    const el = host.querySelector('um-button')!
    const button = inner(el) as HTMLButtonElement
    expect(button.type).toBe('submit')
    expect(button.dataset.radius).toBe('full')
    for (const attr of ['type', 'name', 'value', 'form', 'title', 'radius']) el.removeAttribute(attr)
    expect(button.type).toBe('button')
    expect(button.hasAttribute('name')).toBe(false)
    expect(button.hasAttribute('value')).toBe(false)
    expect(button.hasAttribute('form')).toBe(false)
    expect(button.hasAttribute('title')).toBe(false)
    expect(button.dataset.radius).toBeUndefined()
  })

  it('creates a ripple after being re-enabled and none while disabled or loading', () => {
    const host = mount('<um-button disabled>Press</um-button>')
    const el = host.querySelector('um-button')!
    const button = inner(el)
    // jsdom has no layout; triggerRipple skips zero-sized targets.
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({ width: 120, height: 40, left: 0, top: 0 } as DOMRect)
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    expect(button.querySelector('.ripple')).toBeNull()
    el.removeAttribute('disabled')
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    expect(button.querySelectorAll('.ripple')).toHaveLength(1)
    el.setAttribute('loading', '')
    button.querySelector('.ripple')!.remove()
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }))
    expect(button.querySelector('.ripple')).toBeNull()
  })

  it('forwards aria-label to the native control for icon-only buttons', () => {
    const host = mount('<um-button icon-only aria-label="Close"><svg></svg></um-button>')
    const el = host.querySelector('um-button')!
    const button = inner(el)
    expect(button.getAttribute('aria-label')).toBe('Close')
    el.setAttribute('aria-label', 'Dismiss')
    expect(button.getAttribute('aria-label')).toBe('Dismiss')
    el.removeAttribute('aria-label')
    expect(button.hasAttribute('aria-label')).toBe(false)
  })

  it('defaults to the reference solid/default/md appearance', () => {
    const host = mount('<um-button>Default</um-button>')
    const button = inner(host.querySelector('um-button')!)
    expect(button.dataset.variant).toBe('solid')
    expect(button.dataset.color).toBe('default')
    expect(button.dataset.size).toBe('md')
  })
})

describe('UmButton native form semantics', () => {
  it('does not submit forms unless type="submit", and submits its name/value as the submitter', () => {
    const host = mount(`<form>
      <input name="title" value="Draft">
      <um-button id="plain">Preview</um-button>
      <um-button id="submit" type="submit" name="intent" value="publish">Publish</um-button>
    </form>`)
    const form = host.querySelector('form')!
    const submitted: Array<[string, string | null]> = []
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      const submitter = (event as SubmitEvent).submitter as HTMLButtonElement | null
      submitted.push([new FormData(form).get('title') as string, submitter?.name ? `${submitter.name}=${submitter.value}` : null])
    })
    inner(host.querySelector('#plain')!).click()
    expect(submitted).toEqual([])
    inner(host.querySelector('#submit')!).click()
    expect(submitted).toEqual([['Draft', 'intent=publish']])
  })

  it('resets the owning form with type="reset" and blocks activation while disabled or loading', () => {
    const host = mount(`<form>
      <input name="title" value="Initial">
      <um-button id="reset" type="reset">Reset</um-button>
      <um-button id="submit" type="submit" disabled>Save</um-button>
    </form>`)
    const form = host.querySelector('form')!
    const input = form.querySelector('input')!
    const onSubmit = vi.fn((event: Event) => event.preventDefault())
    form.addEventListener('submit', onSubmit)
    input.value = 'Changed'
    inner(host.querySelector('#reset')!).click()
    expect(input.value).toBe('Initial')

    const submit = host.querySelector('#submit')!
    inner(submit).click()
    submit.removeAttribute('disabled')
    submit.setAttribute('loading', '')
    inner(submit).click()
    expect(onSubmit).not.toHaveBeenCalled()
    submit.removeAttribute('loading')
    inner(submit).click()
    expect(onSubmit).toHaveBeenCalledOnce()
  })
})

describe('UmButton link semantics', () => {
  it('drops the destination of disabled or loading links and restores it on the same anchor', () => {
    const host = mount('<um-button href="/settings">Settings</um-button>')
    const el = host.querySelector('um-button')!
    const anchor = inner(el) as HTMLAnchorElement
    expect(anchor.tagName).toBe('A')
    expect(anchor.getAttribute('href')).toBe('/settings')

    el.setAttribute('disabled', '')
    expect(inner(el)).toBe(anchor)
    expect(anchor.hasAttribute('href')).toBe(false)
    expect(anchor.getAttribute('aria-disabled')).toBe('true')
    expect(anchor.tabIndex).toBe(-1)

    el.removeAttribute('disabled')
    el.setAttribute('loading', '')
    expect(anchor.hasAttribute('href')).toBe(false)
    expect(anchor.getAttribute('aria-disabled')).toBe('true')
    expect(anchor.getAttribute('aria-busy')).toBe('true')
    expect(anchor.hasAttribute('disabled')).toBe(false)

    el.removeAttribute('loading')
    expect(anchor.getAttribute('href')).toBe('/settings')
    expect(anchor.hasAttribute('aria-disabled')).toBe(false)
    expect(anchor.hasAttribute('aria-busy')).toBe(false)
    expect(anchor.hasAttribute('tabindex')).toBe(false)
  })

  it('switches between anchor and button when href is added or removed', () => {
    const host = mount('<um-button type="submit">Go</um-button>')
    const el = host.querySelector('um-button')!
    el.setAttribute('href', '/next')
    expect(inner(el).tagName).toBe('A')
    expect(inner(el).textContent).toBe('Go')
    expect(inner(el).hasAttribute('type')).toBe(false)
    el.removeAttribute('href')
    expect(inner(el).tagName).toBe('BUTTON')
    expect((inner(el) as HTMLButtonElement).type).toBe('submit')
    expect(inner(el).textContent).toBe('Go')
  })
})

describe('UmButtonGroup', () => {
  it('passes variant, color, size and radius to buttons that do not set their own', () => {
    const host = mount(`<um-button-group variant="bordered" color="primary" size="sm" radius="full">
      <um-button id="a">A</um-button>
      <um-button id="b" variant="solid" size="lg">B</um-button>
    </um-button-group>`)
    const a = inner(host.querySelector('#a')!)
    const b = inner(host.querySelector('#b')!)
    expect([a.dataset.variant, a.dataset.color, a.dataset.size, a.dataset.radius]).toEqual(['bordered', 'primary', 'sm', 'full'])
    expect([b.dataset.variant, b.dataset.color, b.dataset.size, b.dataset.radius]).toEqual(['solid', 'primary', 'lg', 'full'])
  })

  it('updates grouped buttons when group attributes change and disables them with the group', () => {
    const host = mount('<um-button-group variant="flat"><um-button id="a">A</um-button><um-button id="b">B</um-button></um-button-group>')
    const group = host.querySelector('um-button-group')!
    const a = inner(host.querySelector('#a')!) as HTMLButtonElement
    group.setAttribute('variant', 'ghost')
    group.setAttribute('color', 'danger')
    expect(a.dataset.variant).toBe('ghost')
    expect(a.dataset.color).toBe('danger')
    group.removeAttribute('variant')
    expect(a.dataset.variant).toBe('solid')

    group.setAttribute('disabled', '')
    expect(a.disabled).toBe(true)
    expect((inner(host.querySelector('#b')!) as HTMLButtonElement).disabled).toBe(true)
    group.removeAttribute('disabled')
    expect(a.disabled).toBe(false)
  })
})
