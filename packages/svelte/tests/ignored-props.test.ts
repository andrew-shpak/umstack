import { flushSync, mount, unmount } from 'svelte'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import Harness from './IgnoredPropsHarness.svelte'

let cleanup = async () => {}
// jsdom has no DataTransfer; the component only needs an assignable file list.
beforeEach(() => vi.stubGlobal('DataTransfer', class {
  files: File[] = []
  items = { add: (file: File) => this.files.push(file) }
}))
afterEach(async () => { await cleanup(); document.body.replaceChildren(); vi.unstubAllGlobals() })

function render(props: { max?: number; selectionMode?: 'single' | 'multiple' } = {}) {
  const container = document.createElement('div')
  document.body.append(container)
  const app = mount(Harness, { target: container, props })
  cleanup = () => unmount(app)
  flushSync()
  return container
}

function open(item: HTMLDetailsElement) {
  item.open = true
  item.dispatchEvent(new Event('toggle'))
}

function select(input: HTMLInputElement, sizes: number[]) {
  const files = sizes.map((size, index) => new File(['x'.repeat(size)], `${index}.txt`))
  Object.defineProperty(input, 'files', { value: files, writable: true, configurable: true })
  input.dispatchEvent(new Event('change', { bubbles: true }))
  flushSync()
}

it('keeps one accordion item open in single mode and leaves nested accordions alone', () => {
  const [first, nested, second] = Array.from(render().querySelectorAll('details')) as [HTMLDetailsElement, HTMLDetailsElement, HTMLDetailsElement]
  open(first)
  open(nested)
  expect(first.open).toBe(true)
  open(second)
  expect(first.open).toBe(false)
  expect(nested.open).toBe(true)
  expect(second.open).toBe(true)
})

it('lets several accordion items stay open in multiple mode', () => {
  const [first, , second] = Array.from(render({ selectionMode: 'multiple' }).querySelectorAll('details')) as [HTMLDetailsElement, HTMLDetailsElement, HTMLDetailsElement]
  open(first)
  open(second)
  expect(first.open).toBe(true)
})

it('hides avatars above max and shows how many are hidden', () => {
  const group = render({ max: 2 }).querySelector('.avatar-group')!
  const overflow = [...group.children].map(child => child.hasAttribute('data-avatar-overflow'))
  expect(overflow).toEqual([false, false, true, false])
  expect(group.querySelector<HTMLElement>('.avatar-count')!.hidden).toBe(false)
  expect(group.querySelector('.avatar-count')!.textContent).toBe('+1')
})

it('starts open when defaultOpen is set', () => {
  expect(render().querySelector('.dropdown-trigger')!.getAttribute('aria-expanded')).toBe('true')
})

it('drops files over maxSize or maxFiles and says why', () => {
  const container = render()
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!
  expect(container.querySelector('.upload-dropzone-hint')!.textContent).toBe('Max size: 4 B')
  select(input, [9, 2])
  expect(Array.from(input.files!, file => file.name)).toEqual(['1.txt'])
  expect(container.querySelector('.upload-error-message')!.textContent).toBe('0.txt: file is too large.')
  select(input, [1, 1, 1])
  expect(input.files).toHaveLength(2)
  expect(container.querySelector('.upload-error-message')!.textContent).toBe('2.txt: too many files.')
  select(input, [1])
  expect(container.querySelector('.upload-error-message')).toBeNull()
})
