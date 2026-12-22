import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { Table, TableBody, TableCell, TableRow } from '../src/table.js'

let cleanup = async () => {}
beforeEach(() => { (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true })
afterEach(async () => { await cleanup(); document.body.replaceChildren() })

async function mount(content: ReactNode) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  cleanup = async () => act(() => root.unmount())
  const draw = async (next: ReactNode) => act(() => root.render(next))
  await draw(content)
  return { container, draw }
}

it('shows the empty table content while the mapped rows are empty', async () => {
  const table = (names: string[]) => (
    <Table>
      <TableBody emptyContent="No users" colSpan={2}>
        {names.map(name => <TableRow key={name}><TableCell>{name}</TableCell></TableRow>)}
      </TableBody>
    </Table>
  )
  const { container, draw } = await mount(table([]))
  const empty = container.querySelector<HTMLTableCellElement>('.table-empty')
  expect([empty?.textContent, empty?.colSpan]).toEqual(['No users', 2])
  await draw(table(['Olena']))
  expect(container.querySelector('.table-empty')).toBeNull()
  expect(container.querySelectorAll('tbody tr')).toHaveLength(1)
})
