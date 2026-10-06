import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmStepper, UmStepperItem } from '../elements/um-stepper.js'

customElements.define('um-stepper-item', UmStepperItem)
customElements.define('um-stepper', UmStepper)
afterEach(() => document.body.replaceChildren())
function mount(attributes = '') {
  document.body.innerHTML = `<um-stepper label="Enrollment progress" ${attributes}>
    <um-stepper-item value="details" title="Details" description="Enter your name" panel-id="form-panel"></um-stepper-item>
    <um-stepper-item value="payment" title="Payment" disabled></um-stepper-item>
    <um-stepper-item value="documents" title="Documents"><span slot="icon">Document icon</span></um-stepper-item>
    <um-stepper-item value="review" title="Review"></um-stepper-item>
  </um-stepper>`
  return document.querySelector<UmStepper>('um-stepper')!
}
function item(root: HTMLElement, value: string) { return root.querySelector<UmStepperItem>(`um-stepper-item[value="${value}"]`)! }
function button(root: HTMLElement, value: string) { return item(root, value).querySelector<HTMLButtonElement>('button')! }
function key(node: HTMLElement, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true })
  node.dispatchEvent(event)
  return event
}
async function settle() { await new Promise<void>(resolve => setTimeout(resolve, 0)) }

describe('UmStepper', () => {
  it('exposes an ordered list with numbered current steps and described panel controls', () => {
    const root = mount()
    expect(root.querySelector('nav')!.getAttribute('aria-label')).toBe('Enrollment progress')
    expect(root.querySelectorAll('ol > um-stepper-item > li')).toHaveLength(4)
    expect(root.activeStep).toBe('details')
    expect(button(root, 'details').getAttribute('aria-label')).toBe('Step 1: Details')
    expect(button(root, 'details').getAttribute('aria-current')).toBe('step')
    expect(button(root, 'details').getAttribute('aria-controls')).toBe('form-panel')
    expect(button(root, 'details').getAttribute('aria-describedby')).toBe(item(root, 'details').querySelector('.stepper-description')!.id)
    expect(button(root, 'payment').disabled).toBe(true)
    expect(button(root, 'payment').tabIndex).toBe(-1)
  })

  it('uses value defaults, updates completed status, and emits one composed selection event', () => {
    const root = mount('default-active-step="documents"')
    const changed = vi.fn()
    root.addEventListener('um-change', changed)
    expect(item(root, 'details').querySelector<HTMLElement>('.stepper-item')!.dataset.completed).toBe('true')
    expect(item(root, 'details').querySelector<HTMLElement>('.stepper-check')!.hidden).toBe(false)
    button(root, 'review').click()
    button(root, 'review').click()
    expect(root.activeStep).toBe('review')
    expect(changed).toHaveBeenCalledOnce()
    const event = changed.mock.calls[0]![0] as CustomEvent
    expect(event.detail).toEqual({ activeStep: 'review' })
    expect(event.bubbles).toBe(true)
    expect(event.composed).toBe(true)
    root.setAttribute('default-active-step', 'details')
    expect(root.activeStep).toBe('review')
  })

  it('keeps controlled selection pending until the owner accepts and preserves focus', () => {
    const root = mount('active-step="details"')
    const changed = vi.fn()
    root.addEventListener('um-change', changed)
    const review = button(root, 'review')
    review.focus()
    review.click()
    expect(root.activeStep).toBe('details')
    expect(review.hasAttribute('aria-current')).toBe(false)
    expect((changed.mock.calls[0]![0] as CustomEvent).detail).toEqual({ activeStep: 'review' })
    root.activeStep = 'review'
    expect(button(root, 'review')).toBe(review)
    expect(document.activeElement).toBe(review)
    expect(review.getAttribute('aria-current')).toBe('step')
    expect(changed).toHaveBeenCalledOnce()
  })

  it('accepts controlled selection synchronously through the selection event', () => {
    const root = mount('active-step="details"')
    root.addEventListener('um-change', event => { root.activeStep = (event as CustomEvent<{ activeStep: string }>).detail.activeStep })
    button(root, 'documents').click()
    expect(root.activeStep).toBe('documents')
    expect(button(root, 'documents').getAttribute('aria-current')).toBe('step')
  })

  it('wraps keyboard traversal, skips disabled steps, and supports Home and End', () => {
    const root = mount()
    const details = button(root, 'details')
    details.focus()
    expect(key(details, 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(button(root, 'documents'))
    expect(root.activeStep).toBe('documents')
    key(button(root, 'documents'), 'ArrowLeft')
    expect(root.activeStep).toBe('details')
    key(details, 'ArrowLeft')
    expect(root.activeStep).toBe('review')
    key(button(root, 'review'), 'Home')
    expect(document.activeElement).toBe(details)
    key(details, 'End')
    expect(document.activeElement).toBe(button(root, 'review'))
  })

  it('uses vertical arrows and horizontal RTL direction without swallowing other keys', () => {
    const root = mount('orientation="vertical"')
    const details = button(root, 'details')
    details.focus()
    expect(key(details, 'ArrowRight').defaultPrevented).toBe(false)
    key(details, 'ArrowDown')
    expect(root.activeStep).toBe('documents')
    key(button(root, 'documents'), 'ArrowUp')
    expect(root.activeStep).toBe('details')
    root.setAttribute('orientation', 'horizontal')
    root.querySelector('nav')!.style.direction = 'rtl'
    key(details, 'ArrowLeft')
    expect(root.activeStep).toBe('documents')
  })

  it('guards group and item disabled interaction, including synthetic events, then reenables', () => {
    const root = mount()
    const changed = vi.fn()
    root.addEventListener('um-change', changed)
    button(root, 'payment').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    key(button(root, 'payment'), 'End')
    root.setAttribute('disabled', '')
    expect([...root.querySelectorAll('button')].every(node => node.disabled && node.tabIndex === -1)).toBe(true)
    button(root, 'review').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    key(button(root, 'review'), 'Home')
    expect(changed).not.toHaveBeenCalled()
    root.removeAttribute('disabled')
    button(root, 'review').click()
    expect(root.activeStep).toBe('review')
    expect(changed).toHaveBeenCalledOnce()
    expect(button(root, 'payment').disabled).toBe(true)
  })

  it('shows effective errors, suppresses completion and pulse, and clears error descriptions', async () => {
    const root = mount('active-step="review" error disable-animation')
    const details = item(root, 'details')
    details.setAttribute('error', '')
    details.setAttribute('error-message', 'Fix your name')
    const review = item(root, 'review')
    review.setAttribute('description', 'Check your answers')
    review.setAttribute('error-message', 'Fix validation errors')
    await settle()
    expect(details.querySelector<HTMLElement>('.stepper-item')!.dataset.completed).toBe('false')
    expect(details.querySelector<HTMLElement>('.stepper-error-icon')!.hidden).toBe(false)
    expect(review.querySelector<HTMLElement>('.stepper-pulse')!.hidden).toBe(true)
    const description = review.querySelector('.stepper-description')!
    const message = review.querySelector<HTMLElement>('.stepper-error-message')!
    expect(message.hidden).toBe(false)
    expect(button(root, 'review').getAttribute('aria-describedby')).toBe(`${description.id} ${message.id}`)
    expect(root.querySelector('nav')!.hasAttribute('data-disable-animation')).toBe(true)
    root.removeAttribute('error')
    expect(message.hidden).toBe(true)
    expect(button(root, 'review').getAttribute('aria-describedby')).toBe(description.id)
    expect(review.querySelector<HTMLElement>('.stepper-pulse')!.hidden).toBe(false)
  })

  it('preserves rich named slot nodes and updates their accessible content', async () => {
    const root = mount()
    const review = item(root, 'review')
    review.insertAdjacentHTML('beforeend', '<strong slot="title">Confirm enrollment</strong><span slot="description">Final checks</span><span slot="error-message">Missing signature</span><span slot="icon">Pen icon</span>')
    await settle()
    const title = review.querySelector('strong')!
    root.activeStep = 'review'
    review.setAttribute('error', '')
    await settle()
    expect(button(root, 'review').getAttribute('aria-label')).toBe('Step 4: Confirm enrollment')
    expect(review.querySelector('.stepper-description')!.textContent).toBe('Final checks')
    expect(review.querySelector('.stepper-error-message')!.textContent).toBe('Missing signature')
    review.setAttribute('title', 'Attribute fallback')
    await settle()
    expect(review.querySelector('strong')).toBe(title)
    expect(button(root, 'review').getAttribute('aria-label')).toBe('Step 4: Confirm enrollment')
  })

  it('updates uncontrolled selection after item removal and handles empty lists', async () => {
    const root = mount('default-active-step="documents"')
    const changed = vi.fn()
    root.addEventListener('um-change', changed)
    item(root, 'documents').remove()
    await settle()
    expect(root.activeStep).toBe('details')
    expect(changed).not.toHaveBeenCalled()
    for (const entry of root.querySelectorAll('um-stepper-item')) entry.remove()
    await settle()
    expect(root.activeStep).toBeUndefined()
    expect(root.querySelector('ol')!.children).toHaveLength(0)
  })

  it('does not duplicate markup or listeners after reconnecting and cleans detached listeners', () => {
    const root = mount()
    const changed = vi.fn()
    root.addEventListener('um-change', changed)
    const review = button(root, 'review')
    root.remove()
    review.click()
    expect(changed).not.toHaveBeenCalled()
    document.body.append(root)
    review.click()
    expect(changed).toHaveBeenCalledOnce()
    expect(root.querySelectorAll('nav')).toHaveLength(1)
    expect(root.querySelectorAll('ol')).toHaveLength(1)
    expect(root.querySelectorAll('.stepper-trigger')).toHaveLength(4)
  })
})
