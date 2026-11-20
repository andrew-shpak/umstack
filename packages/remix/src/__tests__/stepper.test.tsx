import { createRoot, on } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Stepper, StepperItem } from '../stepper.js'
import type { StepperProps } from '../stepper.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}
function view(props: StepperProps = {}) {
  return <Stepper label="Enrollment progress" {...props}>
    <StepperItem value="details" title="Details" description="Enter your name" panelId="form-panel" />
    <StepperItem value="payment" title="Payment" disabled />
    <StepperItem value="documents" title="Documents" icon={<span>Document icon</span>} />
    <StepperItem value="review" title="Review" />
  </Stepper>
}
function item(container: HTMLElement, value: string) { return container.querySelector<HTMLElement>(`.stepper-item[data-value="${value}"]`)! }
function button(container: HTMLElement, value: string) { return item(container, value).querySelector<HTMLButtonElement>('button')! }
function key(node: HTMLElement, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true })
  node.dispatchEvent(event)
  root.flush()
  return event
}

describe('Stepper', () => {
  it('exposes a labeled ordered list, numbered steps, panel association, and the first active step', () => {
    const container = mount(view())
    expect(container.querySelector('nav')!.getAttribute('aria-label')).toBe('Enrollment progress')
    expect(container.querySelectorAll('ol > li')).toHaveLength(4)
    expect(button(container, 'details').getAttribute('aria-current')).toBe('step')
    expect(button(container, 'details').getAttribute('aria-label')).toBe('Step 1: Details')
    expect(button(container, 'details').getAttribute('aria-controls')).toBe('form-panel')
    const description = item(container, 'details').querySelector('.stepper-description')!
    expect(button(container, 'details').getAttribute('aria-describedby')).toBe(description.id)
    expect(button(container, 'payment').disabled).toBe(true)
    expect(button(container, 'payment').tabIndex).toBe(-1)
    expect(item(container, 'details').querySelector<HTMLElement>('.stepper-pulse')!.hidden).toBe(false)
  })

  it('selects by value, marks completed steps, preserves defaults, and uses the current callback', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(view({ defaultActiveStep: 'documents', onActiveStepChange: first }))
    expect(item(container, 'details').dataset.completed).toBe('true')
    expect(item(container, 'details').querySelector<HTMLElement>('.stepper-check')!.hidden).toBe(false)
    expect(item(container, 'documents').querySelector<HTMLElement>('.stepper-icon')!.hidden).toBe(false)
    button(container, 'review').click()
    root.flush()
    expect(first).toHaveBeenCalledExactlyOnceWith('review')
    root.render(view({ defaultActiveStep: 'details', onActiveStepChange: latest }))
    root.flush()
    expect(button(container, 'review').getAttribute('aria-current')).toBe('step')
    button(container, 'details').click()
    button(container, 'details').click()
    root.flush()
    expect(latest).toHaveBeenCalledExactlyOnceWith('details')
    expect(first).toHaveBeenCalledOnce()
  })

  it('waits for controlled owner acceptance without replacing focused buttons', () => {
    const changed = vi.fn()
    const container = mount(view({ activeStep: 'details', onActiveStepChange: changed }))
    const review = button(container, 'review')
    review.focus()
    review.click()
    root.flush()
    expect(changed).toHaveBeenCalledExactlyOnceWith('review')
    expect(button(container, 'details').getAttribute('aria-current')).toBe('step')
    expect(review.hasAttribute('aria-current')).toBe(false)
    root.render(view({ activeStep: 'review', onActiveStepChange: changed }))
    root.flush()
    expect(button(container, 'review')).toBe(review)
    expect(document.activeElement).toBe(review)
    expect(review.getAttribute('aria-current')).toBe('step')
    expect(changed).toHaveBeenCalledOnce()
  })

  it('accepts controlled updates through handle.update', () => {
    const changed = vi.fn()
    function Owner(handle: Handle) {
      let activeStep = 'details'
      return () => view({ activeStep, onActiveStepChange: value => { changed(value); activeStep = value; handle.update() } })
    }
    const container = mount(<Owner />)
    button(container, 'documents').click()
    root.flush()
    expect(changed).toHaveBeenCalledExactlyOnceWith('documents')
    expect(button(container, 'documents').getAttribute('aria-current')).toBe('step')
  })

  it('wraps enabled keyboard traversal and supports Home and End', () => {
    const changed = vi.fn()
    const container = mount(view({ onActiveStepChange: changed }))
    const details = button(container, 'details')
    const documents = button(container, 'documents')
    const review = button(container, 'review')
    details.focus()
    expect(key(details, 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(documents)
    key(documents, 'ArrowLeft')
    expect(document.activeElement).toBe(details)
    key(details, 'ArrowLeft')
    expect(document.activeElement).toBe(review)
    key(review, 'Home')
    expect(document.activeElement).toBe(details)
    key(details, 'End')
    expect(document.activeElement).toBe(review)
    expect(changed.mock.calls.map(([value]) => value)).toEqual(['documents', 'details', 'review', 'details', 'review'])
  })

  it('uses vertical arrows and honors horizontal RTL direction', () => {
    const container = mount(view({ orientation: 'vertical' }))
    const details = button(container, 'details')
    details.focus()
    expect(key(details, 'ArrowRight').defaultPrevented).toBe(false)
    key(details, 'ArrowDown')
    expect(document.activeElement).toBe(button(container, 'documents'))
    key(button(container, 'documents'), 'ArrowUp')
    expect(document.activeElement).toBe(details)
    root.render(view())
    root.flush()
    container.querySelector('nav')!.style.direction = 'rtl'
    key(details, 'ArrowLeft')
    expect(document.activeElement).toBe(button(container, 'documents'))
  })

  it('keeps the current step when a consumer prevents activation or handles a shortcut', () => {
    const changed = vi.fn<(value: string) => void>()
    const container = mount(view({ onActiveStepChange: changed }))
    const details = button(container, 'details')
    const review = button(container, 'review')
    details.focus()

    review.addEventListener('click', event => event.preventDefault(), { once: true })
    review.click()
    details.addEventListener('keydown', event => event.preventDefault(), { once: true })
    key(details, 'End')
    const shortcut = new KeyboardEvent('keydown', { key: 'End', ctrlKey: true, bubbles: true, cancelable: true })
    details.dispatchEvent(shortcut)
    root.flush()

    expect(shortcut.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(details)
    expect(details.getAttribute('aria-current')).toBe('step')
    expect(changed).not.toHaveBeenCalled()

    key(details, 'End')
    expect(document.activeElement).toBe(review)
    expect(changed).toHaveBeenCalledExactlyOnceWith('review')
  })

  it('blocks item and group disabled interactions, including synthetic events, and can reenable them', () => {
    const changed = vi.fn()
    const container = mount(view({ onActiveStepChange: changed }))
    button(container, 'payment').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    key(button(container, 'payment'), 'End')
    expect(changed).not.toHaveBeenCalled()
    root.render(view({ disabled: true, onActiveStepChange: changed }))
    root.flush()
    expect([...container.querySelectorAll('button')].every(node => node.disabled && node.tabIndex === -1)).toBe(true)
    button(container, 'review').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    key(button(container, 'review'), 'Home')
    expect(changed).not.toHaveBeenCalled()
    root.render(view({ onActiveStepChange: changed }))
    root.flush()
    button(container, 'review').click()
    root.flush()
    expect(changed).toHaveBeenCalledExactlyOnceWith('review')
    expect(button(container, 'payment').disabled).toBe(true)
  })

  it('shows errors instead of completion and describes current errors without an active pulse', () => {
    function errorView(error: boolean) {
      return <Stepper activeStep="review" error={error} disableAnimation>
        <StepperItem value="details" title="Details" error errorMessage="Fix your name" />
        <StepperItem value="review" title="Review" description="Check your answers" errorMessage="Fix validation errors" />
      </Stepper>
    }
    const container = mount(errorView(true))
    const details = item(container, 'details')
    const review = item(container, 'review')
    expect(details.dataset.completed).toBe('false')
    expect(details.querySelector<HTMLElement>('.stepper-error-icon')!.hidden).toBe(false)
    expect(review.dataset.error).toBe('true')
    expect(review.querySelector<HTMLElement>('.stepper-pulse')!.hidden).toBe(true)
    const description = review.querySelector('.stepper-description')!
    const message = review.querySelector<HTMLElement>('.stepper-error-message')!
    expect(button(container, 'review').getAttribute('aria-describedby')).toBe(`${description.id} ${message.id}`)
    expect(container.querySelector('nav')!.hasAttribute('data-disable-animation')).toBe(true)
    root.render(errorView(false))
    root.flush()
    expect(message.hidden).toBe(true)
    expect(button(container, 'review').getAttribute('aria-describedby')).toBe(description.id)
    expect(review.querySelector<HTMLElement>('.stepper-pulse')!.hidden).toBe(false)
  })

  it('falls back when an uncontrolled active item is removed and handles an empty list', () => {
    const changed = vi.fn()
    const container = mount(view({ defaultActiveStep: 'documents', onActiveStepChange: changed }))
    root.render(<Stepper onActiveStepChange={changed}><StepperItem value="review" title="Review" /></Stepper>)
    root.flush()
    expect(button(container, 'review').getAttribute('aria-current')).toBe('step')
    expect(changed).not.toHaveBeenCalled()
    root.render(<Stepper />)
    root.flush()
    expect(container.querySelector('ol')!.children).toHaveLength(0)
  })

  it('keeps rich labels and custom mixins and does not submit its containing form', () => {
    const clicked = vi.fn()
    const submitted = vi.fn()
    const container = mount(<form><Stepper mix={[on('click', clicked)]}>
      <StepperItem value="one" title={<strong>Personal information</strong>} />
      <StepperItem value="two" ariaLabel="Final confirmation">Confirm details</StepperItem>
    </Stepper></form>)
    container.querySelector('form')!.addEventListener('submit', submitted)
    button(container, 'two').click()
    root.flush()
    expect(container.querySelector('strong')!.textContent).toBe('Personal information')
    expect(button(container, 'two').getAttribute('aria-label')).toBe('Final confirmation')
    expect(submitted).not.toHaveBeenCalled()
    expect(clicked).toHaveBeenCalledOnce()
  })

  it('removes selection listeners on disposal', () => {
    const changed = vi.fn()
    const container = mount(view({ onActiveStepChange: changed }))
    const review = button(container, 'review')
    root.dispose()
    review.click()
    review.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }))
    expect(changed).not.toHaveBeenCalled()
  })
})
