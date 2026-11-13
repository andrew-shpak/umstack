import { createRoot } from '@remix-run/component'
import { afterEach, expect, it } from 'vitest'
import { Button } from '../button.js'
import { Checkbox } from '../checkbox.js'
import { Table, TableBody, TableRow, TableCell } from '../table.js'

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
