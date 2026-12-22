import { createRoot } from '@remix-run/component'
import { afterEach, expect, it, vi } from 'vitest'
import { Alert } from '../alert.js'
import { Button } from '../button.js'
import { Checkbox } from '../checkbox.js'
import { Menu, MenuItem } from '../menu.js'
import { NavbarMenuToggle } from '../navbar.js'
import { Snippet } from '../snippet.js'
import { Table, TableBody, TableRow, TableCell } from '../table.js'
import { Toast } from '../toast.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
function mount() {
  const container = document.createElement('div'); document.body.append(container)
  root = createRoot(container)
  return container
}
it('keeps an explicit name on both button and link rendering branches', () => {
  const container = mount()
  root.render(<Button aria-label="Save">✓</Button>)
  expect(container.querySelector('button')!.getAttribute('aria-label')).toBe('Save')
  root.render(<Button href="/save" aria-label="Save link">✓</Button>)
  expect(container.querySelector('a')!.getAttribute('aria-label')).toBe('Save link')
})
it('applies checkbox names and descriptions to the native input', () => {
  const container = mount()
  root.render(<Checkbox aria-label="Agree" aria-describedby="terms" />)
  expect(container.querySelector('input')!.getAttribute('aria-label')).toBe('Agree')
  expect(container.querySelector('input')!.getAttribute('aria-describedby')).toBe('terms')
})
it('names the table rather than the surrounding scroll wrapper', () => {
  const container = mount()
  root.render(<Table aria-label="Invoices"><TableBody><TableRow><TableCell>Paid</TableCell></TableRow></TableBody></Table>)
  expect(container.querySelector('table')!.getAttribute('aria-label')).toBe('Invoices')
  expect(container.querySelector('.table-wrapper')!.hasAttribute('aria-label')).toBe(false)
})

it('uses type="button" on Alert dismiss so clicking it inside a form does not submit', () => {
  const container = mount()
  const onSubmit = vi.fn((event: Event) => event.preventDefault())
  root.render(
    <form>
      <Alert setup={{ dismissible: true }} icon={<span>!</span>}>Saved with warnings</Alert>
    </form>,
  )
  root.flush()
  const form = container.querySelector('form')!
  form.addEventListener('submit', onSubmit)
  const close = container.querySelector<HTMLButtonElement>('.alert-close')!
  expect(close.type).toBe('button')
  close.click()
  expect(onSubmit).not.toHaveBeenCalled()
  expect(container.querySelector('.alert-icon')!.getAttribute('aria-hidden')).toBe('true')
})

it('hides decorative icons and prompt symbols from assistive technology', () => {
  const container = mount()
  root.render(
    <div>
      <Toast setup={{ closeable: true }} duration={0} icon={<span>i</span>}>Saved</Toast>
      <Snippet>pnpm test</Snippet>
      <NavbarMenuToggle />
      <Menu label="Actions">
        <MenuItem value="edit" icon={<span>*</span>}>Edit</MenuItem>
      </Menu>
    </div>,
  )
  root.flush()

  expect(container.querySelector('.toast-icon')!.getAttribute('aria-hidden')).toBe('true')
  expect(container.querySelector('.toast-close svg')!.getAttribute('aria-hidden')).toBe('true')
  expect(container.querySelector('.snippet-symbol')!.getAttribute('aria-hidden')).toBe('true')
  expect(container.querySelector('.snippet-copy-icon')!.getAttribute('aria-hidden')).toBe('true')
  expect(container.querySelector('.snippet-check-icon')!.getAttribute('aria-hidden')).toBe('true')
  expect(container.querySelector('.navbar-toggle-icon')!.getAttribute('aria-hidden')).toBe('true')
  expect(container.querySelector('.menu-item-icon')!.getAttribute('aria-hidden')).toBe('true')
})
