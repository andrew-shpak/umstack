import { createSignal, flush, For } from 'solid-js'
import { render } from '@solidjs/web'
import type { JSX } from '@solidjs/web'
import { afterEach, expect, it, vi } from 'vitest'
import { Table, TableBody, TableCell, TableRow } from '../src/table.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function mount(content: () => JSX.Element) {
  const container = document.createElement('div')
  document.body.append(container)
  cleanup = render(content, container)
  flush()
  return container
}

it('shows the empty table content while the row list is empty and builds each row once', () => {
  const [names, setNames] = createSignal<string[]>([])
  const built = vi.fn()
  const Row = (props: { name: string }) => {
    built()
    return <TableRow><TableCell>{props.name}</TableCell></TableRow>
  }
  const container = mount(() => (
    <Table>
      <TableBody emptyContent="No users" colSpan={2}>
        <For each={names()}>{name => <Row name={name} />}</For>
      </TableBody>
    </Table>
  ))
  const empty = container.querySelector<HTMLTableCellElement>('.table-empty')
  expect([empty?.textContent, empty?.colSpan]).toEqual(['No users', 2])
  setNames(['Olena'])
  flush()
  expect(container.querySelector('.table-empty')).toBeNull()
  expect(container.querySelectorAll('tbody tr')).toHaveLength(1)
  expect(built).toHaveBeenCalledOnce()
})
