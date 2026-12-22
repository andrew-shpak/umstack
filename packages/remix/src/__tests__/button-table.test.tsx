import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button, ButtonGroup } from '../button.js'
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '../table.js'

let root: ReturnType<typeof createRoot>
afterEach(() => {
  root?.dispose()
  document.body.replaceChildren()
})

function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

function rerender(node: RemixNode) {
  root.render(node)
  root.flush()
}

describe('Button appearance and content', () => {
  it('defaults to the reference solid/default/md appearance', () => {
    const container = mount(<Button>Default</Button>)
    const button = container.querySelector('button')!
    expect(button.dataset.variant).toBe('solid')
    expect(button.dataset.color).toBe('default')
    expect(button.dataset.size).toBe('md')
  })

  it('replaces the content on the spinner side while loading, like the reference', () => {
    const start = <span class="start-icon">S</span>
    const end = <span class="end-icon">E</span>
    const container = mount(<Button startContent={start} endContent={end}>Save</Button>)
    expect(container.querySelector('.start-icon')).not.toBeNull()
    rerender(<Button loading startContent={start} endContent={end}>Save</Button>)
    const button = container.querySelector('button')!
    expect(button.querySelector('.start-icon')).toBeNull()
    expect(button.firstElementChild!.className).toBe('btn-spinner')
    expect(button.querySelector('.end-icon')).not.toBeNull()
    root.dispose()

    const endContainer = mount(<Button loading setup={{ spinnerPlacement: 'end' }} startContent={start} endContent={end}>Save</Button>)
    const endButton = endContainer.querySelector('button')!
    expect(endButton.querySelector('.end-icon')).toBeNull()
    expect(endButton.lastElementChild!.className).toBe('btn-spinner')
    expect(endButton.querySelector('.start-icon')).not.toBeNull()
  })

  it('keeps link semantics for enabled href buttons', () => {
    const container = mount(<Button href="/settings">Settings</Button>)
    const anchor = container.querySelector('a')!
    expect(anchor.getAttribute('href')).toBe('/settings')
    expect(anchor.hasAttribute('role')).toBe(false)
  })
})

describe('Button native form semantics', () => {
  it('only submits with type="submit" and reports its name/value as the submitter', () => {
    const container = mount(<form>
      <input name="title" value="Draft" />
      <Button>Preview</Button>
      <Button setup={{ type: 'submit' }} name="intent" value="publish">Publish</Button>
    </form>)
    const form = container.querySelector('form')!
    const submitted: string[] = []
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      const submitter = (event as SubmitEvent).submitter as HTMLButtonElement
      submitted.push(`${new FormData(form).get('title')}:${submitter.name}=${submitter.value}`)
    })
    const [preview, publish] = Array.from(container.querySelectorAll('button')) as [HTMLButtonElement, HTMLButtonElement]
    preview.click()
    expect(submitted).toEqual([])
    publish.click()
    expect(submitted).toEqual(['Draft:intent=publish'])
  })

  it('resets the owning form with type="reset"', () => {
    const container = mount(<form>
      <input name="title" defaultValue="Initial" />
      <Button setup={{ type: 'reset' }}>Reset</Button>
    </form>)
    const input = container.querySelector('input')!
    input.value = 'Changed'
    container.querySelector('button')!.click()
    expect(input.value).toBe('Initial')
  })
})

describe('ButtonGroup', () => {
  it('exposes group semantics and passes appearance to buttons that do not set their own', () => {
    const container = mount(<ButtonGroup setup={{ variant: 'bordered', color: 'primary', size: 'sm', radius: 'full' }}>
      <Button>A</Button>
      <Button setup={{ variant: 'solid', size: 'lg' }}>B</Button>
    </ButtonGroup>)
    const group = container.querySelector('.btn-group')!
    expect(group.getAttribute('role')).toBe('group')
    const [a, b] = Array.from(container.querySelectorAll('button')) as [HTMLButtonElement, HTMLButtonElement]
    expect([a.dataset.variant, a.dataset.color, a.dataset.size, a.dataset.radius]).toEqual(['bordered', 'primary', 'sm', 'full'])
    expect([b.dataset.variant, b.dataset.color, b.dataset.size, b.dataset.radius]).toEqual(['solid', 'primary', 'lg', 'full'])
  })

  it('disables every grouped button while the group is disabled', () => {
    const onClick = vi.fn()
    const container = mount(<ButtonGroup disabled><Button>A</Button><Button>B</Button></ButtonGroup>)
    const buttons = Array.from(container.querySelectorAll('button'))
    buttons.forEach((button) => button.addEventListener('click', onClick))
    expect(buttons.map((button) => button.disabled)).toEqual([true, true])
    rerender(<ButtonGroup><Button>A</Button><Button>B</Button></ButtonGroup>)
    expect(Array.from(container.querySelectorAll('button')).map((button) => button.disabled)).toEqual([false, false])
  })
})

describe('Table accessibility and empty state', () => {
  it('exposes aria-sort on sortable columns', () => {
    const header = (direction?: 'asc' | 'desc') => <Table>
      <TableHeader><TableRow>
        <TableColumn setup={{ sortable: true }} sortDirection={direction}>Name</TableColumn>
        <TableColumn>Role</TableColumn>
      </TableRow></TableHeader>
    </Table>
    const container = mount(header('asc'))
    const [name, role] = Array.from(container.querySelectorAll('th')) as [HTMLTableCellElement, HTMLTableCellElement]
    expect(name.getAttribute('aria-sort')).toBe('ascending')
    expect(role.hasAttribute('aria-sort')).toBe(false)
    rerender(header('desc'))
    expect(name.getAttribute('aria-sort')).toBe('descending')
    rerender(header())
    expect(name.getAttribute('aria-sort')).toBe('none')
  })

  it('shows the empty state when mapped rows are empty and hides it once rows arrive', () => {
    const body = (rows: string[]) => <Table>
      <TableBody emptyContent="No users" colSpan={2}>
        {rows.map((name) => <TableRow><TableCell>{name}</TableCell><TableCell>Admin</TableCell></TableRow>)}
      </TableBody>
    </Table>
    const container = mount(body([]))
    const empty = container.querySelector('.table-empty') as HTMLTableCellElement
    expect(empty?.textContent).toBe('No users')
    expect(empty.colSpan).toBe(2)
    rerender(body(['Alice']))
    expect(container.querySelector('.table-empty')).toBeNull()
    expect(container.querySelectorAll('tbody tr')).toHaveLength(1)
  })
})
