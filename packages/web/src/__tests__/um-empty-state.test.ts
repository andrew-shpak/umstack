import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmEmptyState } from '../elements/um-empty-state.js'

beforeAll(() => {
  if (!customElements.get('um-empty-state')) customElements.define('um-empty-state', UmEmptyState)
})
afterEach(() => document.body.replaceChildren())

function mount(attributes: Record<string, string> = {}, ...children: Node[]) {
  const element = document.createElement('um-empty-state') as UmEmptyState
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  element.append(...children)
  document.body.append(element)
  return element
}

const settled = async () => { await Promise.resolve(); await Promise.resolve() }

describe('UmEmptyState', () => {
  it('renders labelled headings and descriptions with safe text attribute values', () => {
    const text = '<img src=x onerror=alert(1)>'
    const element = mount({ title: text, description: text })
    const root = element.querySelector('section')!
    expect(root.dataset.variant).toBe('framed')
    expect(root.dataset.size).toBe('default')
    expect(root.getAttribute('aria-labelledby')).toBe(element.querySelector('h3')!.id)
    expect(root.getAttribute('aria-describedby')).toBe(element.querySelector('p')!.id)
    expect(element.querySelector('h3')!.textContent).toBe(text)
    expect(element.querySelector('p')!.textContent).toBe(text)
    expect(element.querySelector('img')).toBeNull()
    expect(element.querySelector<HTMLElement>('.empty-state-icon')!.hidden).toBe(true)
    expect(element.querySelector<HTMLElement>('.empty-state-actions')!.hidden).toBe(true)
  })

  it('preserves action identity, listeners and input values through attribute patches and reconnects', () => {
    const input = document.createElement('input')
    input.value = 'Keep this draft'
    const button = document.createElement('button')
    button.textContent = 'Add student'
    button.slot = 'action'
    const clicked = vi.fn()
    button.addEventListener('click', clicked)
    const element = mount({ title: 'No students' }, input, button)
    const root = element.querySelector('section')!
    const titleId = root.getAttribute('aria-labelledby')
    element.setAttribute('size', 'compact')
    element.setAttribute('variant', 'unframed')
    element.setAttribute('heading-level', '2')
    element.setAttribute('description', 'Add your first student.')
    element.setAttribute('shadow', 'lg')
    element.setAttribute('disable-animation', '')
    expect(root.dataset.size).toBe('compact')
    expect(root.dataset.variant).toBe('unframed')
    expect(root.dataset.shadow).toBe('lg')
    expect(root.hasAttribute('data-disable-animation')).toBe(true)
    expect(element.querySelector('h2')!.id).toBe(titleId)
    expect(element.querySelector('input')).toBe(input)
    expect(input.value).toBe('Keep this draft')
    button.click()
    element.remove()
    document.body.append(element)
    button.click()
    expect(clicked).toHaveBeenCalledTimes(2)
    expect(element.querySelector('section')).toBe(root)
    expect(element.querySelectorAll('.empty-state-actions')).toHaveLength(1)
    expect(element.querySelector('button')).toBe(button)
    expect(input.value).toBe('Keep this draft')
    element.removeAttribute('description')
    element.removeAttribute('disable-animation')
    expect(root.getAttribute('aria-describedby')).toBeNull()
    expect(element.querySelector('p')!.hidden).toBe(true)
    expect(root.hasAttribute('data-disable-animation')).toBe(false)
  })

  it('projects slots added after connection, responds to slot changes, and restores attribute fallbacks', async () => {
    const element = mount({ title: 'Fallback title', description: 'Fallback description' })
    const icon = document.createElement('span')
    icon.slot = 'icon'
    icon.textContent = '⌕'
    const title = document.createElement('strong')
    title.slot = 'title'
    title.textContent = 'No matching courses'
    const description = document.createElement('span')
    description.slot = 'description'
    description.textContent = 'Try a different filter.'
    element.append(icon, title, description)
    await settled()
    expect(element.querySelector('.empty-state-icon')!.getAttribute('aria-hidden')).toBe('true')
    expect(element.querySelector<HTMLElement>('.empty-state-icon')!.hidden).toBe(false)
    expect(element.querySelector('h3')!.textContent).toBe('No matching courses')
    expect(element.querySelector('p')!.textContent).toBe('Try a different filter.')
    expect(element.querySelector('.empty-state-title strong')).toBe(title)

    title.slot = 'action'
    description.remove()
    await settled()
    expect(element.querySelector('h3')!.textContent).toBe('Fallback title')
    expect(element.querySelector('.empty-state-actions strong')).toBe(title)
    expect(element.querySelector('p')!.textContent).toBe('Fallback description')
    icon.remove()
    title.remove()
    await settled()
    expect(element.querySelector<HTMLElement>('.empty-state-icon')!.hidden).toBe(true)
    expect(element.querySelector<HTMLElement>('.empty-state-actions')!.hidden).toBe(true)
  })

  it('falls back for invalid variants and headings and removes empty accessible references', () => {
    const first = mount({ title: 'First', 'heading-level': '0', size: 'invalid', variant: 'invalid', shadow: 'invalid' })
    const second = mount({ title: 'Second' })
    const root = first.querySelector('section')!
    expect(first.querySelector('h3')).toBeTruthy()
    expect(root.dataset.size).toBe('default')
    expect(root.dataset.variant).toBe('framed')
    expect(root.hasAttribute('data-shadow')).toBe(false)
    expect(root.getAttribute('aria-labelledby')).not.toBe(second.querySelector('section')!.getAttribute('aria-labelledby'))
    first.removeAttribute('title')
    expect(root.getAttribute('aria-labelledby')).toBeNull()
    expect(first.querySelector('h3')!.hidden).toBe(true)
  })
})
